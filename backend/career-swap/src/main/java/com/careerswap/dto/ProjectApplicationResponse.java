
package com.careerswap.dto;

import java.time.LocalDateTime;

public class ProjectApplicationResponse {

    private Long id;
    private Long projectId;
    private String projectTitle;
    private Long applicantId;
    private String applicantName;
    private String applicantEmail;
    private String message;
    private String status;
    private LocalDateTime createdAt;

    public ProjectApplicationResponse(
            Long id,
            Long projectId,
            String projectTitle,
            Long applicantId,
            String applicantName,
            String applicantEmail,
            String message,
            String status,
            LocalDateTime createdAt) {

        this.id = id;
        this.projectId = projectId;
        this.projectTitle = projectTitle;
        this.applicantId = applicantId;
        this.applicantName = applicantName;
        this.applicantEmail = applicantEmail;
        this.message = message;
        this.status = status;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public Long getProjectId() {
        return projectId;
    }

    public String getProjectTitle() {
        return projectTitle;
    }

    public Long getApplicantId() {
        return applicantId;
    }

    public String getApplicantName() {
        return applicantName;
    }

    public String getApplicantEmail() {
        return applicantEmail;
    }

    public String getMessage() {
        return message;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
