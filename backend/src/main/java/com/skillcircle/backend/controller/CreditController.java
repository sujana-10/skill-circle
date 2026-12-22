package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.CreditSummary;
import com.skillcircle.backend.dto.TransactionResponse;
import com.skillcircle.backend.service.CreditService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/credits")
public class CreditController {

    private final CreditService creditService;

    public CreditController(CreditService creditService) {
        this.creditService = creditService;
    }

    @GetMapping
    public CreditSummary summary(Authentication authentication) {
        return creditService.summary(authentication.getName());
    }

    @GetMapping("/transactions")
    public List<TransactionResponse> history(Authentication authentication) {
        return creditService.history(authentication.getName());
    }
}