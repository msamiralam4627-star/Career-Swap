
package com.careerswap.dto;

import com.careerswap.entity.Skill;
import java.time.LocalDateTime;

public class SkillResponse {

    private Long id;
    private String skillName;
    private String skillType;
    private LocalDateTime createdAt;

    public SkillResponse(Skill skill) {
        this.id = skill.getId();
        this.skillName = skill.getSkillName();
        this.skillType = skill.getSkillType();
        this.createdAt = skill.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public String getSkillName() {
        return skillName;
    }

    public String getSkillType() {
        return skillType;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
