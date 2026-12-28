package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.DisputeRequest;
import com.skillcircle.backend.dto.DisputeResponse;
import com.skillcircle.backend.service.DisputeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/disputes")
public class DisputeController {

    private final DisputeService disputeService;

    public DisputeController(DisputeService disputeService) {
        this.disputeService = disputeService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DisputeResponse raise(@Valid @RequestBody DisputeRequest request,
                                 Authentication authentication) {
        return disputeService.raise(authentication.getName(), request);
    }

    @GetMapping("/mine")
    public List<DisputeResponse> mine(Authentication authentication) {
        return disputeService.mine(authentication.getName());
    }
}
