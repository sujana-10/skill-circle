package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.CategoryRequest;
import com.skillcircle.backend.dto.DisputeResolveRequest;
import com.skillcircle.backend.dto.DisputeResponse;
import com.skillcircle.backend.entity.Category;
import com.skillcircle.backend.repository.CategoryRepository;
import com.skillcircle.backend.service.DisputeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DisputeService disputeService;

    private final CategoryRepository categoryRepository;

    public AdminController(DisputeService disputeService, CategoryRepository categoryRepository) {
        this.disputeService = disputeService;
        this.categoryRepository = categoryRepository;
    }

    @PostMapping("/categories")
    public ResponseEntity<?> addCategory(@Valid @RequestBody CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "That category already exists"));
        }
        Category category = new Category(name);
        category.setImage(emptyToNull(request.image()));
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(categoryRepository.save(category));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<?> updateCategory(@PathVariable Long id,
                                            @Valid @RequestBody CategoryRequest request) {
        Category category = categoryRepository.findById(id).orElse(null);
        if (category == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Category not found"));
        }
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "That category already exists"));
        }
        category.setName(name);
        if (request.image() != null) {
            category.setImage(emptyToNull(request.image()));
        }
        return ResponseEntity.ok(categoryRepository.save(category));
    }

    private static String emptyToNull(String value) {
        return value == null || value.isEmpty() ? null : value;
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