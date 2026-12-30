package com.skillcircle.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank @Size(max = 100) String name,
        // Optional. About 200 KB of PNG or JPG once base64 encoded.
        // When editing: null keeps the current picture, an empty string removes it
        @Size(max = 280_000, message = "must be smaller than 200 KB")
        @Pattern(regexp = "|data:image/(png|jpeg);base64,[A-Za-z0-9+/=]+", message = "must be a PNG or JPG")
        String image
) {
}
