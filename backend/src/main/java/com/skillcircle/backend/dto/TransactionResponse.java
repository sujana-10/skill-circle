package com.skillcircle.backend.dto;

import com.skillcircle.backend.enums.TransactionType;

import java.time.LocalDateTime;

public record TransactionResponse(
        Long id,
        TransactionType type,
        int amount,
        String description,
        LocalDateTime createdAt
) {
}