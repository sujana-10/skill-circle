package com.skillcircle.backend.controller;

import com.skillcircle.backend.dto.CategoryRequest;
import com.skillcircle.backend.dto.DisputeResolveRequest;
import com.skillcircle.backend.dto.DisputeResponse;
import com.skillcircle.backend.dto.UserResponse;
import com.skillcircle.backend.entity.Category;
import com.skillcircle.backend.entity.User;
import com.skillcircle.backend.enums.Role;
import com.skillcircle.backend.repository.CategoryRepository;
import com.skillcircle.backend.repository.UserRepository;
import com.skillcircle.backend.service.DisputeService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Sort;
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

    private final UserRepository userRepository;

    public AdminController(DisputeService disputeService, CategoryRepository categoryRepository,
                           UserRepository userRepository) {
        this.disputeService = disputeService;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/users")
    public List<UserResponse> users() {
        return userRepository.findAll(Sort.by("name")).stream()
                .map(AdminController::summary)
                .toList();
    }

    @PostMapping("/users/{id}/admin")
    public ResponseEntity<?> addAdmin(@PathVariable Long id, Authentication authentication) {
        return changeRole(id, Role.ADMIN, authentication);
    }

    @DeleteMapping("/users/{id}/admin")
    public ResponseEntity<?> removeAdmin(@PathVariable Long id, Authentication authentication) {
        return changeRole(id, Role.MEMBER, authentication);
    }

    private ResponseEntity<?> changeRole(Long id, Role role, Authentication authentication) {
        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found"));
        }
        // Because nobody can remove themselves, there is always an administrator left
        if (role == Role.MEMBER && user.getEmail().equals(authentication.getName())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "You cannot remove your own administrator access"));
        }
        user.setRole(role);
        return ResponseEntity.ok(summary(userRepository.save(user)));
    }

    private static UserResponse summary(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.getBio());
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