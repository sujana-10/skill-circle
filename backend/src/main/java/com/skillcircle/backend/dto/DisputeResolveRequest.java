package com.skillcircle.backend.dto;

import com.skillcircle.backend.enums.DisputeResolution;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DisputeResolveRequest(
        @NotNull DisputeResolution resolution,
        @Size(max = 500) String adminNote
) {
}