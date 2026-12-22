package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.SkillRequest;
import com.skillcircle.backend.dto.SkillResponse;
import com.skillcircle.backend.service.SkillService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillService skillService;

    public SkillController(SkillService skillService) {
        this.skillService = skillService;
    }

    @GetMapping
    public List<SkillResponse> list(@RequestParam(required = false) Long categoryId,
                                    @RequestParam(required = false) String q) {
        return skillService.list(categoryId, q);
    }

    @GetMapping("/mine")
    public List<SkillResponse> mine(Authentication authentication) {
        return skillService.mine(authentication.getName());
    }

    @GetMapping("/{id}")
    public SkillResponse get(@PathVariable Long id) {
        return skillService.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SkillResponse create(@Valid @RequestBody SkillRequest request,
                                Authentication authentication) {
        return skillService.create(authentication.getName(), request);
    }

    @PutMapping("/{id}")
    public SkillResponse update(@PathVariable Long id,
                                @Valid @RequestBody SkillRequest request,
                                Authentication authentication) {
        return skillService.update(id, authentication.getName(), request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id, Authentication authentication) {
        skillService.delete(id, authentication.getName());
    }
}