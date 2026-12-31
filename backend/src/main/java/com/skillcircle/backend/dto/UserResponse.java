package com.skillcircle.backend.dto;

import com.skillcircle.backend.enums.Role;

public record UserResponse(Long id, String name, String email, Role role, String bio) {
}