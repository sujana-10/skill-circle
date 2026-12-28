package com.skillcircle.backend.dto;

import java.util.List;

public record RecommendationResponse(SkillResponse skill, int score, List<String> reasons) {
}