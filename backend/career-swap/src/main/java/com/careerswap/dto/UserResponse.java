
package com.careerswap.dto;

import java.time.LocalDateTime;

public class UserResponse {

    private Long id;
    private String fullName;
    private String email;
    private String role;
    private String location;
    private String education;
    private String experience;
    private String bio;
    private LocalDateTime createdAt;

    // Existing constructor — preserves compatibility
    public UserResponse(Long id, String fullName, String email,
                        String role, String location,
                        LocalDateTime createdAt) {
        this(id, fullName, email, role, location,
             null, null, null, createdAt);
    }

    // New constructor — includes profile information
    public UserResponse(Long id, String fullName, String email,
                        String role, String location,
                        String education, String experience,
                        String bio, LocalDateTime createdAt) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.location = location;
        this.education = education;
        this.experience = experience;
        this.bio = bio;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getRole() {
        return role;
    }

    public String getLocation() {
        return location;
    }

    public String getEducation() {
        return education;
    }

    public String getExperience() {
        return experience;
    }

    public String getBio() {
        return bio;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
