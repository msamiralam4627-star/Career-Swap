
package com.careerswap.controller;

import com.careerswap.dto.ProjectApplicationRequest;
import com.careerswap.dto.ProjectApplicationResponse;
import com.careerswap.entity.Project;
import com.careerswap.entity.ProjectApplication;
import com.careerswap.entity.User;
import com.careerswap.repository.ProjectApplicationRepository;
import com.careerswap.repository.ProjectRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ProjectApplicationController {

    private final ProjectApplicationRepository applicationRepository;
    private final ProjectRepository projectRepository;

    public ProjectApplicationController(
            ProjectApplicationRepository applicationRepository,
            ProjectRepository projectRepository) {

        this.applicationRepository = applicationRepository;
        this.projectRepository = projectRepository;
    }

    // 1. Apply to a project
    @PostMapping("/projects/{projectId}/applications")
    @Transactional
    public ResponseEntity<ProjectApplicationResponse> applyToProject(
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectApplicationRequest request,
            @AuthenticationPrincipal User currentUser) {

        System.out.println("===== APPLY API REACHED =====");

        // Check authenticated user
        if (currentUser == null) {
            System.out.println("ERROR: Current user is NULL");

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication required");
        }

        System.out.println("Logged-in user: " + currentUser.getEmail());
        System.out.println("Logged-in user ID: " + currentUser.getId());
        System.out.println("Requested project ID: " + projectId);

        // Find project
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Project not found"));

        System.out.println("Project owner: "
                + project.getOwner().getEmail());

        System.out.println("Project owner ID: "
                + project.getOwner().getId());

        // Prevent applying to own project
        if (project.getOwner().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot apply to your own project");
        }

        // Check project status
        if (!"Open".equalsIgnoreCase(project.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This project is not open for applications");
        }

        // Prevent duplicate applications
        boolean alreadyApplied =
                applicationRepository.existsByProject_IdAndApplicant_Id(
                        projectId, currentUser.getId());

        if (alreadyApplied) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already applied to this project");
        }

        // Create application
        ProjectApplication application = new ProjectApplication();

        application.setProject(project);
        application.setApplicant(currentUser);
        application.setMessage(request.getMessage());
        application.setStatus("PENDING");

        ProjectApplication saved =
                applicationRepository.save(application);

        System.out.println("APPLICATION CREATED SUCCESSFULLY");
        System.out.println("Application ID: " + saved.getId());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertToResponse(saved));
    }

    // 2. View applications submitted by current user
    @GetMapping("/applications/mine")
    @Transactional(readOnly = true)
    public ResponseEntity<List<ProjectApplicationResponse>> getMyApplications(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication required");
        }

        List<ProjectApplicationResponse> applications =
                applicationRepository
                        .findByApplicant_IdOrderByCreatedAtDesc(
                                currentUser.getId())
                        .stream()
                        .map(this::convertToResponse)
                        .toList();

        return ResponseEntity.ok(applications);
    }

    // 3. View applications received for current user's projects
    @GetMapping("/applications/received")
    @Transactional(readOnly = true)
    public ResponseEntity<List<ProjectApplicationResponse>> getReceivedApplications(
            @AuthenticationPrincipal User currentUser) {

        if (currentUser == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication required");
        }

        List<ProjectApplicationResponse> applications =
                applicationRepository
                        .findByProject_Owner_IdOrderByCreatedAtDesc(
                                currentUser.getId())
                        .stream()
                        .map(this::convertToResponse)
                        .toList();

        return ResponseEntity.ok(applications);
    }

    // 4. Accept an application
    @PatchMapping("/applications/{applicationId}/accept")
    @Transactional
    public ResponseEntity<ProjectApplicationResponse> acceptApplication(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal User currentUser) {

        ProjectApplication application = getApplication(applicationId);

        verifyProjectOwner(application, currentUser);
        verifyPending(application);

        application.setStatus("ACCEPTED");

        return ResponseEntity.ok(convertToResponse(application));
    }

    // 5. Reject an application
    @PatchMapping("/applications/{applicationId}/reject")
    @Transactional
    public ResponseEntity<ProjectApplicationResponse> rejectApplication(
            @PathVariable Long applicationId,
            @AuthenticationPrincipal User currentUser) {

        ProjectApplication application = getApplication(applicationId);

        verifyProjectOwner(application, currentUser);
        verifyPending(application);

        application.setStatus("REJECTED");

        return ResponseEntity.ok(convertToResponse(application));
    }

    // Find application by ID
    private ProjectApplication getApplication(Long applicationId) {

        return applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Application not found"));
    }

    // Verify that the logged-in user owns the project
    private void verifyProjectOwner(
            ProjectApplication application,
            User currentUser) {

        if (currentUser == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User authentication required");
        }

        Long ownerId = application.getProject().getOwner().getId();

        if (!ownerId.equals(currentUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only the project owner can manage applications");
        }
    }

    // Only pending applications can be processed
    private void verifyPending(ProjectApplication application) {

        if (!"PENDING".equalsIgnoreCase(application.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This application has already been processed");
        }
    }

    // Convert entity to response DTO
    private ProjectApplicationResponse convertToResponse(
            ProjectApplication application) {

        return new ProjectApplicationResponse(
                application.getId(),
                application.getProject().getId(),
                application.getProject().getTitle(),
                application.getApplicant().getId(),
                application.getApplicant().getFullName(),
                application.getApplicant().getEmail(),
                application.getMessage(),
                application.getStatus(),
                application.getCreatedAt()
        );
    }
}
