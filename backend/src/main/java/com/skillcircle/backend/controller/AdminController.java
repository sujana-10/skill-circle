package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.DisputeResolveRequest;
import com.skillcircle.backend.dto.DisputeResponse;
import com.skillcircle.backend.service.DisputeService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DisputeService disputeService;

    public AdminController(DisputeService disputeService) {
        this.disputeService = disputeService;
    }

    @GetMapping("/disputes")
    public List<DisputeResponse> openDisputes() {
        return disputeService.openDisputes();
    }

    @PostMapping("/disputes/{id}/resolve")
    public DisputeResponse resolve(@PathVariable Long id,
                                   @Valid @RequestBody DisputeResolveRequest request,
                                   Authentication authentication) {
        return disputeService.resolve(id, authentication.getName(), request);
    }
}