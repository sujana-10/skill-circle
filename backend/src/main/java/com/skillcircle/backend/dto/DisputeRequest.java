package com.skillcircle.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DisputeRequest(
        @NotNull Long sessionId,
        @NotBlank @Size(max = 1000) String reason
) {
}