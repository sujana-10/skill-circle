package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.MatchingProfile;
import com.skillcircle.backend.dto.RecommendationResponse;
import com.skillcircle.backend.service.MatchingService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matching")
public class MatchingController {

    private final MatchingService matchingService;

    public MatchingController(MatchingService matchingService) {
        this.matchingService = matchingService;
    }

    @GetMapping("/profile")
    public MatchingProfile getProfile(Authentication authentication) {
        return matchingService.getProfile(authentication.getName());
    }

    @PutMapping("/profile")
    public MatchingProfile saveProfile(@RequestBody MatchingProfile request,
                                       Authentication authentication) {
        return matchingService.saveProfile(authentication.getName(), request);
    }

    @GetMapping("/recommendations")
    public List<RecommendationResponse> recommendations(Authentication authentication) {
        return matchingService.recommend(authentication.getName());
    }
}