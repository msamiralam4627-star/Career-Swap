
package com.careerswap.repository;

import com.careerswap.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SkillRepository extends JpaRepository<Skill, Long> {

    List<Skill> findByUser_IdOrderByCreatedAtDesc(Long userId);

    boolean existsByUser_IdAndSkillNameIgnoreCaseAndSkillType(
        Long userId,
        String skillName,
        String skillType
    );
}
