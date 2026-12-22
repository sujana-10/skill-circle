package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.SessionCreateRequest;
import com.skillcircle.backend.dto.SessionResponse;
import com.skillcircle.backend.service.SessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SessionResponse create(@Valid @RequestBody SessionCreateRequest request,
                                  Authentication authentication) {
        return sessionService.create(authentication.getName(), request);
    }

    @GetMapping("/outgoing")
    public List<SessionResponse> outgoing(Authentication authentication) {
        return sessionService.outgoing(authentication.getName());
    }

    @GetMapping("/incoming")
    public List<SessionResponse> incoming(Authentication authentication) {
        return sessionService.incoming(authentication.getName());
    }

    @PostMapping("/{id}/accept")
    public SessionResponse accept(@PathVariable Long id, Authentication authentication) {
        return sessionService.accept(id, authentication.getName());
    }

    @PostMapping("/{id}/decline")
    public SessionResponse decline(@PathVariable Long id, Authentication authentication) {
        return sessionService.decline(id, authentication.getName());
    }

    @PostMapping("/{id}/cancel")
    public SessionResponse cancel(@PathVariable Long id, Authentication authentication) {
        return sessionService.cancel(id, authentication.getName());
    }

    @PostMapping("/{id}/confirm")
    public SessionResponse confirm(@PathVariable Long id, Authentication authentication) {
        return sessionService.confirm(id, authentication.getName());
    }
}