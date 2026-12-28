package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.ReviewRequest;
import com.skillcircle.backend.dto.ReviewResponse;
import com.skillcircle.backend.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReviewResponse create(@Valid @RequestBody ReviewRequest request,
                                 Authentication authentication) {
        return reviewService.create(authentication.getName(), request);
    }

    @GetMapping("/reviewed-sessions")
    public List<Long> reviewedSessions(Authentication authentication) {
        return reviewService.reviewedSessionIds(authentication.getName());
    }

    @GetMapping("/skill/{skillId}")
    public List<ReviewResponse> forSkill(@PathVariable Long skillId) {
        return reviewService.forSkill(skillId);
    }
}