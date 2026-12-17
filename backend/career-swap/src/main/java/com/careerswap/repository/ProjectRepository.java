
package com.careerswap.repository;

import com.careerswap.entity.Project;
import com.careerswap.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findAllByOrderByCreatedAtDesc();

    List<Project> findByOwnerOrderByCreatedAtDesc(User owner);

}
