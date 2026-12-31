package com.skillcircle.backend.service;

import com.skillcircle.backend.dto.SkillRequest;
import com.skillcircle.backend.dto.SkillResponse;
import com.skillcircle.backend.entity.Category;
import com.skillcircle.backend.entity.Skill;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.repository.CategoryRepository;
import com.skillcircle.backend.repository.ReviewRepository;
import com.skillcircle.backend.repository.SkillRepository;
import com.skillcircle.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SkillService {

    private final SkillRepository skillRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;

    public SkillService(SkillRepository skillRepository,
                        CategoryRepository categoryRepository,
                        UserRepository userRepository,
                        ReviewRepository reviewRepository) {
        this.skillRepository = skillRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.reviewRepository = reviewRepository;
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> list(Long categoryId, String q) {
        String text = (q == null) ? "" : q.trim();
        List<Skill> skills = (categoryId == null)
                ? skillRepository.findByActiveTrueAndTitleContainingIgnoreCaseOrderByCreatedAtDesc(text)
                : skillRepository.findByActiveTrueAndCategoryIdAndTitleContainingIgnoreCaseOrderByCreatedAtDesc(categoryId, text);
        return skills.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public SkillResponse get(Long id) {
        Skill skill = skillRepository.findById(id)
                .filter(Skill::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill not found"));
        return toResponse(skill);
    }

    @Transactional(readOnly = true)
    public List<SkillResponse> mine(String email) {
        User owner = findUser(email);
        return skillRepository.findByOwnerIdAndActiveTrueOrderByCreatedAtDesc(owner.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public SkillResponse create(String email, SkillRequest request) {
        User owner = findUser(email);
        Category category = findCategory(request.categoryId());

        Skill skill = new Skill();
        skill.setTitle(request.title().trim());
        skill.setDescription(request.description());
        skill.setOwner(owner);
        skill.setCategory(category);
        return toResponse(skillRepository.save(skill));
    }

    @Transactional
    public SkillResponse update(Long id, String email, SkillRequest request) {
        Skill skill = findOwnedSkill(id, email);
        skill.setTitle(request.title().trim());
        skill.setDescription(request.description());
        skill.setCategory(findCategory(request.categoryId()));
        return toResponse(skillRepository.save(skill));
    }

    @Transactional
    public void delete(Long id, String email) {
        Skill skill = findOwnedSkill(id, email);
        skill.setActive(false);
        skillRepository.save(skill);
    }

    private Skill findOwnedSkill(Long id, String email) {
        Skill skill = skillRepository.findById(id)
                .filter(Skill::isActive)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Skill not found"));
        if (!skill.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only change your own skills");
        }
        return skill;
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private Category findCategory(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found"));
    }

    private SkillResponse toResponse(Skill s) {
        Double avg = reviewRepository.averageRatingForSkill(s.getId());
        long count = reviewRepository.countForSkill(s.getId());
        double rounded = (avg == null) ? 0 : Math.round(avg * 10.0) / 10.0;

        return new SkillResponse(
                s.getId(),
                s.getTitle(),
                s.getDescription(),
                s.getCategory().getId(),
                s.getCategory().getName(),
                s.getOwner().getId(),
                s.getOwner().getName(),
                s.getOwner().getBio(),
                rounded,
                count
        );
    }
}