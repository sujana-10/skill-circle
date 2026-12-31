package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.AuthResponse;
import com.skillcircle.backend.dto.LoginRequest;
import com.skillcircle.backend.dto.PasswordChangeRequest;
import com.skillcircle.backend.dto.ProfileUpdateRequest;
import com.skillcircle.backend.dto.RegisterRequest;
import com.skillcircle.backend.dto.UserResponse;
import com.skillcircle.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return authService.getByEmail(authentication.getName());
    }

    @PutMapping("/me")
    public UserResponse updateProfile(@Valid @RequestBody ProfileUpdateRequest request,
                                      Authentication authentication) {
        return authService.updateProfile(authentication.getName(), request);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@Valid @RequestBody PasswordChangeRequest request,
                               Authentication authentication) {
        authService.changePassword(authentication.getName(), request);
    }
}