package com.skillcircle.backend.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public record SessionCreateRequest(
        @NotNull Long skillId,
        @NotNull @Future LocalDateTime startTime,
        @Min(1) @Max(4) int hours,
        @Size(max = 500) String message
) {
}