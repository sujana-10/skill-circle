package com.skillcircle.backend.service;

import com.skillcircle.backend.dto.ReviewRequest;
import com.skillcircle.backend.dto.ReviewResponse;
import com.skillcircle.backend.entity.Review;
import com.skillcircle.backend.entity.SessionRequest;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.SessionStatus;
import com.skillcircle.backend.repository.ReviewRepository;
import com.skillcircle.backend.repository.SessionRepository;
import com.skillcircle.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository,
                         SessionRepository sessionRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReviewResponse create(String email, ReviewRequest request) {
        User reviewer = findUser(email);
        SessionRequest session = sessionRepository.findById(request.sessionId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));

        if (session.getStatus() != SessionStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "You can review only completed sessions");
        }

        boolean isLearner = session.getLearner().getId().equals(reviewer.getId());
        boolean isProvider = session.getProvider().getId().equals(reviewer.getId());
        if (!isLearner && !isProvider) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not part of this session");
        }

        if (reviewRepository.existsBySessionIdAndReviewerId(session.getId(), reviewer.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already reviewed this session");
        }

        Review review = new Review();
        review.setSession(session);
        review.setReviewer(reviewer);
        review.setReviewee(isLearner ? session.getProvider() : session.getLearner());
        review.setSkill(session.getSkill());
        review.setRating(request.rating());
        review.setComment(request.comment());
        return toResponse(reviewRepository.save(review));
    }

    @Transactional(readOnly = true)
    public List<Long> reviewedSessionIds(String email) {
        User user = findUser(email);
        return reviewRepository.findByReviewerId(user.getId())
                .stream().map(r -> r.getSession().getId()).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> forSkill(Long skillId) {
        return reviewRepository.findForSkill(skillId)
                .stream().map(this::toResponse).toList();
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private ReviewResponse toResponse(Review r) {
        return new ReviewResponse(
                r.getId(),
                r.getSession().getId(),
                r.getReviewer().getName(),
                r.getReviewee().getName(),
                r.getRating(),
                r.getComment(),
                r.getCreatedAt()
        );
    }
}