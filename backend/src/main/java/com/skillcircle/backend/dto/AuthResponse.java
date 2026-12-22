package com.skillcircle.backend.dto;

public record AuthResponse(String token, UserResponse user) {
}