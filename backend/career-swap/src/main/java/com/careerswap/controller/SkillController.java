
package com.careerswap.controller;

import com.careerswap.dto.SkillRequest;
import com.careerswap.dto.SkillResponse;
import com.careerswap.entity.Skill;
import com.careerswap.entity.User;
import com.careerswap.repository.SkillRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/skills")
public class SkillController {

    private final SkillRepository skillRepository;

    public SkillController(SkillRepository skillRepository) {
        this.skillRepository = skillRepository;
    }

    // ADD A SKILL
    @PostMapping
    public ResponseEntity<SkillResponse> addSkill(
            @Valid @RequestBody SkillRequest request,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Please log in"
            );
        }

        String skillName = request.getSkillName().trim();
        String skillType = request.getSkillType().trim().toUpperCase();

        if (skillName.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Skill name cannot be empty"
            );
        }

        if (skillRepository.existsByUser_IdAndSkillNameIgnoreCaseAndSkillType(
                user.getId(), skillName, skillType)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT, "This skill already exists"
            );
        }

        Skill skill = new Skill(skillName, skillType, user);
        Skill savedSkill = skillRepository.save(skill);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new SkillResponse(savedSkill));
    }

    // GET LOGGED-IN USER'S SKILLS
    @GetMapping("/me")
    @Transactional(readOnly = true)
    public List<SkillResponse> getMySkills(
            @AuthenticationPrincipal User user) {

        if (user == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Please log in"
            );
        }

        return skillRepository
                .findByUser_IdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(SkillResponse::new)
                .toList();
    }

    // DELETE A SKILL
    @DeleteMapping("/{skillId}")
    public ResponseEntity<Void> deleteSkill(
            @PathVariable Long skillId,
            @AuthenticationPrincipal User user) {

        if (user == null) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED, "Please log in"
            );
        }

        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Skill not found"
                ));

        if (!skill.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You cannot delete another user's skill"
            );
        }

        skillRepository.delete(skill);

        return ResponseEntity.noContent().build();
    }
}
