
package com.careerswap.repository;

import com.careerswap.entity.Connection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConnectionRepository
        extends JpaRepository<Connection, Long> {

    List<Connection> findByReceiver_IdOrderByCreatedAtDesc(Long receiverId);

    List<Connection> findBySender_IdOrderByCreatedAtDesc(Long senderId);

    boolean existsBySender_IdAndReceiver_Id(
            Long senderId,
            Long receiverId
    );
}
