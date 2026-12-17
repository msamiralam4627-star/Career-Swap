
package com.careerswap.dto;

import java.time.LocalDateTime;
import java.util.List;

public class DiscoverUserResponse {

    private Long id;
    private String fullName;
    private String email;
    private String role;
    private String location;
    private LocalDateTime createdAt;
    private List<String> offerSkills;
    private List<String> learnSkills;

    public DiscoverUserResponse(
            Long id,
            String fullName,
            String email,
            String role,
            String location,
            LocalDateTime createdAt,
            List<String> offerSkills,
            List<String> learnSkills) {

        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.location = location;
        this.createdAt = createdAt;
        this.offerSkills = offerSkills;
        this.learnSkills = learnSkills;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<String> getOfferSkills() {
        return offerSkills;
    }

    public List<String> getLearnSkills() {
        return learnSkills;
    }
}
