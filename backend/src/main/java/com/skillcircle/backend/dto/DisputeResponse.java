package com.skillcircle.backend.dto;

import com.skillcircle.backend.enums.DisputeResolution;
import com.skillcircle.backend.enums.DisputeStatus;

import java.time.LocalDateTime;

public record DisputeResponse(
        Long id,
        Long sessionId,
        String skillTitle,
        String learnerName,
        String providerName,
        int hours,
        String raisedByName,
        String reason,
        DisputeStatus status,
        DisputeResolution resolution,
        String adminNote,
        LocalDateTime createdAt,
        LocalDateTime resolvedAt
) {
}