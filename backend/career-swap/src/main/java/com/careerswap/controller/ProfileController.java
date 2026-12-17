
package com.careerswap.controller;

import com.careerswap.dto.ProfileUpdateRequest;
import com.careerswap.dto.UserResponse;
import com.careerswap.entity.User;
import com.careerswap.repository.UserRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/users")
public class ProfileController {

    private final UserRepository userRepository;

    public ProfileController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // ==========================================
    // GET CURRENT USER PROFILE
    // ==========================================

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public ResponseEntity<UserResponse> getCurrentUser(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication required"
            );
        }

        User currentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        return ResponseEntity.ok(toResponse(currentUser));
    }

    // ==========================================
    // UPDATE CURRENT USER PROFILE
    // ==========================================

    @PutMapping("/me")
    @Transactional
    public ResponseEntity<UserResponse> updateProfile(
            @Valid @RequestBody ProfileUpdateRequest request,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication required"
            );
        }

        User currentUser = userRepository.findById(user.getId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        if (request.getFullName() == null ||
                request.getFullName().trim().isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Full name cannot be empty"
            );
        }

        currentUser.setFullName(request.getFullName().trim());
        currentUser.setRole(trimToNull(request.getRole()));
        currentUser.setLocation(trimToNull(request.getLocation()));
        currentUser.setEducation(trimToNull(request.getEducation()));
        currentUser.setExperience(trimToNull(request.getExperience()));
        currentUser.setBio(trimToNull(request.getBio()));

        User updatedUser = userRepository.save(currentUser);

        return ResponseEntity.ok(toResponse(updatedUser));
    }

    // ==========================================
    // CONVERT USER ENTITY TO RESPONSE DTO
    // ==========================================

    private UserResponse toResponse(User user) {

        return new UserResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getLocation(),
                user.getEducation(),
                user.getExperience(),
                user.getBio(),
                user.getCreatedAt()
        );
    }

    // ==========================================
    // TRIM TEXT FIELDS
    // ==========================================

    private String trimToNull(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }

        return value.trim();
    }
}
