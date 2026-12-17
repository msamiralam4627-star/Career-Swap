
package com.careerswap.controller;

import com.careerswap.dto.ProjectRequest;
import com.careerswap.dto.ProjectResponse;
import com.careerswap.entity.Project;
import com.careerswap.entity.User;
import com.careerswap.repository.ProjectRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectRepository projectRepository;

    public ProjectController(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    // CREATE A PROJECT
    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody ProjectRequest request,
            @AuthenticationPrincipal User currentUser) {

        Project project = new Project();

        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setCategory(request.getCategory());
        project.setSkills(request.getSkills());
        project.setTeamSize(request.getTeamSize());
        project.setStatus("Open");
        project.setOwner(currentUser);

        Project savedProject = projectRepository.save(project);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(convertToResponse(savedProject));
    }

    // GET ALL PROJECTS
    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAllProjects() {

        List<ProjectResponse> projects = projectRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::convertToResponse)
                .toList();

        return ResponseEntity.ok(projects);
    }

    // GET PROJECTS CREATED BY LOGGED-IN USER
    @GetMapping("/mine")
    public ResponseEntity<List<ProjectResponse>> getMyProjects(
            @AuthenticationPrincipal User currentUser) {

        List<ProjectResponse> projects = projectRepository
                .findByOwnerOrderByCreatedAtDesc(currentUser)
                .stream()
                .map(this::convertToResponse)
                .toList();

        return ResponseEntity.ok(projects);
    }

    // CONVERT ENTITY INTO RESPONSE DTO
    private ProjectResponse convertToResponse(Project project) {

        return new ProjectResponse(
                project.getId(),
                project.getTitle(),
                project.getDescription(),
                project.getCategory(),
                project.getSkills(),
                project.getTeamSize(),
                project.getStatus(),
                project.getOwner().getId(),
                project.getOwner().getFullName(),
                project.getCreatedAt()
        );
    }
}
