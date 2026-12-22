package com.skillcircle.backend.dto;

import com.skillcircle.backend.enums.SessionStatus;

import java.time.LocalDateTime;

public record SessionResponse(
        Long id,
        Long skillId,
        String skillTitle,
        Long learnerId,
        String learnerName,
        Long providerId,
        String providerName,
        LocalDateTime startTime,
        LocalDateTime endTime,
        int hours,
        SessionStatus status,
        boolean learnerConfirmed,
        boolean providerConfirmed,
        String message
) {
}