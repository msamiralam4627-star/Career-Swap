
package com.careerswap.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Arrays;

public class ProjectResponse {

    private Long id;
    private String title;
    private String description;
    private String category;
    private List<String> skills;
    private Integer teamSize;
    private String status;
    private Long ownerId;
    private String ownerName;
    private LocalDateTime createdAt;

    public ProjectResponse(
            Long id,
            String title,
            String description,
            String category,
            String skills,
            Integer teamSize,
            String status,
            Long ownerId,
            String ownerName,
            LocalDateTime createdAt) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;

        this.skills = Arrays.stream(skills.split(","))
                .map(String::trim)
                .filter(skill -> !skill.isEmpty())
                .toList();

        this.teamSize = teamSize;
        this.status = status;
        this.ownerId = ownerId;
        this.ownerName = ownerName;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getCategory() {
        return category;
    }

    public List<String> getSkills() {
        return skills;
    }

    public Integer getTeamSize() {
        return teamSize;
    }

    public String getStatus() {
        return status;
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public String getOwnerName() {
        return ownerName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
