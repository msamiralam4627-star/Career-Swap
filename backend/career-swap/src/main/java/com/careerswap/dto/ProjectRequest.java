
package com.careerswap.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ProjectRequest {

    @NotBlank(message = "Project title is required")
    @Size(max = 80)
    private String title;

    @NotBlank(message = "Project description is required")
    @Size(max = 600)
    private String description;

    @NotBlank(message = "Project category is required")
    private String category;

    @NotBlank(message = "Required skills are required")
    @Size(max = 500)
    private String skills;

    @NotNull(message = "Team size is required")
    @Min(value = 2, message = "Team size must be at least 2")
    @Max(value = 20, message = "Team size cannot exceed 20")
    private Integer teamSize;

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getSkills() {
        return skills;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }

    public Integer getTeamSize() {
        return teamSize;
    }

    public void setTeamSize(Integer teamSize) {
        this.teamSize = teamSize;
    }
}
