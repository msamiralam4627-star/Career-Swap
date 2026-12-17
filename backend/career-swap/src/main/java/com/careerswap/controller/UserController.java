
package com.careerswap.controller;

import com.careerswap.dto.RegisterRequest;
import com.careerswap.dto.LoginRequest;
import com.careerswap.dto.UserResponse;
import com.careerswap.dto.AuthResponse;
import com.careerswap.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.careerswap.dto.ChangePasswordRequest;
import com.careerswap.entity.User;
import org.springframework.security.core.annotation.AuthenticationPrincipal;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(
            @Valid @RequestBody RegisterRequest request) {

        UserResponse response = userService.registerUser(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(response);
    }

    // LOGIN API
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginUser(
            @Valid @RequestBody LoginRequest request) {

        AuthResponse response = userService.loginUser(request);

        return ResponseEntity.ok(response);
    }


    // CHANGE PASSWORD - AUTHENTICATED USER ONLY
    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody ChangePasswordRequest request) {

        userService.changePassword(
            currentUser,
            request.getCurrentPassword(),
            request.getNewPassword()
        );

        return ResponseEntity.ok(
            java.util.Map.of(
                "message",
                "Password changed successfully"
            )
        );
    }

}
