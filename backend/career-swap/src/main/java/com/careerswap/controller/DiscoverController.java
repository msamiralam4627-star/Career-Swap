
package com.careerswap.controller;

import com.careerswap.dto.DiscoverUserResponse;
import com.careerswap.entity.User;
import com.careerswap.entity.Skill;
import com.careerswap.repository.UserRepository;
import com.careerswap.repository.SkillRepository;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class DiscoverController {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    public DiscoverController(
            UserRepository userRepository,
            SkillRepository skillRepository) {
        this.userRepository = userRepository;
        this.skillRepository = skillRepository;
    }

    @GetMapping("/discover")
    public List<DiscoverUserResponse> discoverUsers(
            @AuthenticationPrincipal User currentUser) {

        return userRepository.findAll()
                .stream()
                .filter(user -> !user.getId().equals(currentUser.getId()))
                .map(user -> {

                    List<Skill> skills =
                            skillRepository.findByUser_IdOrderByCreatedAtDesc(
                                    user.getId()
                            );

                    List<String> offerSkills = skills.stream()
                            .filter(skill -> "OFFER".equalsIgnoreCase(
                                    skill.getSkillType()))
                            .map(Skill::getSkillName)
                            .toList();

                    List<String> learnSkills = skills.stream()
                            .filter(skill -> "LEARN".equalsIgnoreCase(
                                    skill.getSkillType()))
                            .map(Skill::getSkillName)
                            .toList();

                    return new DiscoverUserResponse(
                            user.getId(),
                            user.getFullName(),
                            user.getEmail(),
                            user.getRole(),
                            user.getLocation(),
                            user.getCreatedAt(),
                            offerSkills,
                            learnSkills
                    );
                })
                .toList();
    }
}
