package com.skillcircle.backend.dto;

import java.util.List;

public record MatchingProfile(List<Long> interestCategoryIds, List<SlotDto> slots) {
}