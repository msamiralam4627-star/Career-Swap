
package com.careerswap.repository;

import com.careerswap.entity.ProjectApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectApplicationRepository
        extends JpaRepository<ProjectApplication, Long> {

    boolean existsByProject_IdAndApplicant_Id(
        Long projectId, Long applicantId
    );

    List<ProjectApplication> findByApplicant_IdOrderByCreatedAtDesc(
        Long applicantId
    );

    List<ProjectApplication> findByProject_Owner_IdOrderByCreatedAtDesc(
        Long ownerId
    );

    List<ProjectApplication> findByProject_IdOrderByCreatedAtDesc(
        Long projectId
    );
}
