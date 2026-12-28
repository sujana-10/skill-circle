package com.skillcircle.backend.dto;

import java.time.LocalDateTime;

public record ReviewResponse(
        Long id,
        Long sessionId,
        String reviewerName,
        String revieweeName,
        int rating,
        String comment,
        LocalDateTime createdAt
) {
}