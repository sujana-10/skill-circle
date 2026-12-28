package com.skillcircle.backend.service;

import com.skillcircle.backend.dto.MatchingProfile;
import com.skillcircle.backend.dto.RecommendationResponse;
import com.skillcircle.backend.dto.SlotDto;
import com.skillcircle.backend.entity.AvailabilitySlot;
import com.skillcircle.backend.entity.Category;
import com.skillcircle.backend.entity.LearningInterest;
import com.skillcircle.backend.entity.Skill;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.DayPart;
import com.skillcircle.backend.repository.AvailabilitySlotRepository;
import com.skillcircle.backend.repository.CategoryRepository;
import com.skillcircle.backend.repository.LearningInterestRepository;
import com.skillcircle.backend.repository.ReviewRepository;
import com.skillcircle.backend.repository.SkillRepository;
import com.skillcircle.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MatchingService {

    private record SlotKey(DayOfWeek day, DayPart part) {
    }

    private record Scored(Skill skill, int score, List<String> reasons) {
    }

    private static final int POINTS_INTEREST = 35;
    private static final int POINTS_MUTUAL = 15;
    private static final int POINTS_AVAILABILITY = 25;
    private static final int POINTS_RATING = 25;
    private static final int POINTS_UNRATED = 10;
    private static final int MAX_RESULTS = 10;

    private final LearningInterestRepository interestRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final SkillRepository skillRepository;
    private final ReviewRepository reviewRepository;
    private final SkillService skillService;

    public MatchingService(LearningInterestRepository interestRepository,
                           AvailabilitySlotRepository slotRepository,
                           UserRepository userRepository,
                           CategoryRepository categoryRepository,
                           SkillRepository skillRepository,
                           ReviewRepository reviewRepository,
                           SkillService skillService) {
        this.interestRepository = interestRepository;
        this.slotRepository = slotRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.skillRepository = skillRepository;
        this.reviewRepository = reviewRepository;
        this.skillService = skillService;
    }

    @Transactional(readOnly = true)
    public MatchingProfile getProfile(String email) {
        User user = findUser(email);
        List<Long> interestIds = interestRepository.findByUserId(user.getId()).stream()
                .map(i -> i.getCategory().getId())
                .toList();
        List<SlotDto> slots = slotRepository.findByUserId(user.getId()).stream()
                .map(s -> new SlotDto(s.getDayOfWeek(), s.getDayPart()))
                .toList();
        return new MatchingProfile(interestIds, slots);
    }

    @Transactional
    public MatchingProfile saveProfile(String email, MatchingProfile request) {
        User user = findUser(email);

        Set<Long> categoryIds = new LinkedHashSet<>();
        if (request.interestCategoryIds() != null) {
            categoryIds.addAll(request.interestCategoryIds());
        }

        Set<SlotKey> slotKeys = new LinkedHashSet<>();
        if (request.slots() != null) {
            for (SlotDto slot : request.slots()) {
                if (slot.day() == null || slot.part() == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid time slot");
                }
                slotKeys.add(new SlotKey(slot.day(), slot.part()));
            }
        }

        List<Category> categories = categoryRepository.findAllById(categoryIds);
        if (categories.size() != categoryIds.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown category");
        }

        interestRepository.deleteAllForUser(user.getId());
        slotRepository.deleteAllForUser(user.getId());

        interestRepository.saveAll(
                categories.stream().map(c -> new LearningInterest(user, c)).toList());
        slotRepository.saveAll(
                slotKeys.stream().map(k -> new AvailabilitySlot(user, k.day(), k.part())).toList());

        return new MatchingProfile(
                new ArrayList<>(categoryIds),
                slotKeys.stream().map(k -> new SlotDto(k.day(), k.part())).toList());
    }

    @Transactional(readOnly = true)
    public List<RecommendationResponse> recommend(String email) {
        User me = findUser(email);

        Set<Long> myInterests = interestRepository.findByUserId(me.getId()).stream()
                .map(i -> i.getCategory().getId())
                .collect(Collectors.toSet());
        Set<SlotKey> mySlots = slotRepository.findByUserId(me.getId()).stream()
                .map(s -> new SlotKey(s.getDayOfWeek(), s.getDayPart()))
                .collect(Collectors.toSet());
        Set<Long> myOfferedCategories = skillRepository
                .findByOwnerIdAndActiveTrueOrderByCreatedAtDesc(me.getId()).stream()
                .map(s -> s.getCategory().getId())
                .collect(Collectors.toSet());

        List<Skill> candidates = skillRepository
                .findByActiveTrueAndTitleContainingIgnoreCaseOrderByCreatedAtDesc("").stream()
                .filter(s -> !s.getOwner().getId().equals(me.getId()))
                .toList();
        if (candidates.isEmpty()) {
            return List.of();
        }

        Set<Long> providerIds = candidates.stream()
                .map(s -> s.getOwner().getId())
                .collect(Collectors.toSet());

        Map<Long, Set<Long>> providerInterests = new HashMap<>();
        for (LearningInterest i : interestRepository.findByUserIdIn(providerIds)) {
            providerInterests
                    .computeIfAbsent(i.getUser().getId(), k -> new HashSet<>())
                    .add(i.getCategory().getId());
        }

        Map<Long, Set<SlotKey>> providerSlots = new HashMap<>();
        for (AvailabilitySlot s : slotRepository.findByUserIdIn(providerIds)) {
            providerSlots
                    .computeIfAbsent(s.getUser().getId(), k -> new HashSet<>())
                    .add(new SlotKey(s.getDayOfWeek(), s.getDayPart()));
        }

        List<Scored> scored = new ArrayList<>();
        for (Skill skill : candidates) {
            Long ownerId = skill.getOwner().getId();
            int score = 0;
            List<String> reasons = new ArrayList<>();

            if (myInterests.contains(skill.getCategory().getId())) {
                score += POINTS_INTEREST;
                reasons.add("Matches your learning interest: " + skill.getCategory().getName());
            }

            Set<Long> theirInterests = providerInterests.getOrDefault(ownerId, Set.of());
            boolean mutual = theirInterests.stream().anyMatch(myOfferedCategories::contains);
            if (mutual) {
                score += POINTS_MUTUAL;
                reasons.add(skill.getOwner().getName() + " wants to learn something you offer");
            }

            Set<SlotKey> theirSlots = providerSlots.getOrDefault(ownerId, Set.of());
            long overlap = mySlots.stream().filter(theirSlots::contains).count();
            if (overlap > 0) {
                score += (int) (Math.min(overlap, 4) * POINTS_AVAILABILITY / 4);
                reasons.add(overlap + " shared free time slot" + (overlap > 1 ? "s" : ""));
            }

            long reviewCount = reviewRepository.countForSkill(skill.getId());
            Double average = reviewRepository.averageRatingForSkill(skill.getId());
            if (reviewCount > 0 && average != null) {
                score += (int) Math.round(average / 5.0 * POINTS_RATING);
                reasons.add("Rated " + (Math.round(average * 10.0) / 10.0) + " from "
                        + reviewCount + " review" + (reviewCount > 1 ? "s" : ""));
            } else {
                score += POINTS_UNRATED;
                reasons.add("New skill with no reviews yet");
            }

            scored.add(new Scored(skill, Math.min(score, 100), reasons));
        }

        return scored.stream()
                .sorted(Comparator.comparingInt(Scored::score).reversed())
                .limit(MAX_RESULTS)
                .map(s -> new RecommendationResponse(
                        skillService.get(s.skill().getId()), s.score(), s.reasons()))
                .toList();
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}