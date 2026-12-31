package com.skillcircle.backend.dto;

public record SkillResponse(
        Long id,
        String title,
        String description,
        Long categoryId,
        String categoryName,
        Long ownerId,
        String ownerName,
        String ownerBio,
        double averageRating,
        long reviewCount
) {
}