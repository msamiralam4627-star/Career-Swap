
package com.careerswap.controller;

import com.careerswap.dto.ConnectionResponse;
import com.careerswap.entity.Connection;
import com.careerswap.entity.User;
import com.careerswap.repository.ConnectionRepository;
import com.careerswap.repository.UserRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/connections")
public class ConnectionController {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;

    public ConnectionController(
            ConnectionRepository connectionRepository,
            UserRepository userRepository
    ) {
        this.connectionRepository = connectionRepository;
        this.userRepository = userRepository;
    }

    // Convert entity into safe response DTO
    private ConnectionResponse toResponse(Connection connection) {

        return new ConnectionResponse(
                connection.getId(),
                connection.getSender().getId(),
                connection.getSender().getFullName(),
                connection.getReceiver().getId(),
                connection.getReceiver().getFullName(),
                connection.getStatus(),
                connection.getCreatedAt()
        );
    }

    // SEND CONNECTION REQUEST
    @PostMapping("/{receiverId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ConnectionResponse sendRequest(
            @PathVariable Long receiverId,
            @AuthenticationPrincipal User currentUser
    ) {

        if (currentUser.getId().equals(receiverId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot send a request to yourself."
            );
        }

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                ));

        if (connectionRepository.existsBySender_IdAndReceiver_Id(
                currentUser.getId(), receiverId)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already sent a request to this user."
            );
        }

        Connection connection = new Connection(currentUser, receiver);

        Connection saved = connectionRepository.save(connection);

        return toResponse(saved);
    }

    // GET RECEIVED REQUESTS
    @GetMapping("/received")
    public List<ConnectionResponse> getReceivedRequests(
            @AuthenticationPrincipal User currentUser
    ) {

        return connectionRepository
                .findByReceiver_IdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // GET SENT REQUESTS
    @GetMapping("/sent")
    public List<ConnectionResponse> getSentRequests(
            @AuthenticationPrincipal User currentUser
    ) {

        return connectionRepository
                .findBySender_IdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // ACCEPT REQUEST
    @PatchMapping("/{requestId}/accept")
    public ConnectionResponse acceptRequest(
            @PathVariable Long requestId,
            @AuthenticationPrincipal User currentUser
    ) {

        Connection connection = connectionRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Connection request not found."
                ));

        if (!connection.getReceiver().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot accept this request."
            );
        }

        if (!"PENDING".equals(connection.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This request has already been processed."
            );
        }

        connection.setStatus("ACCEPTED");

        return toResponse(connectionRepository.save(connection));
    }

    // REJECT REQUEST
    @PatchMapping("/{requestId}/reject")
    public ConnectionResponse rejectRequest(
            @PathVariable Long requestId,
            @AuthenticationPrincipal User currentUser
    ) {

        Connection connection = connectionRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Connection request not found."
                ));

        if (!connection.getReceiver().getId().equals(currentUser.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot reject this request."
            );
        }

        if (!"PENDING".equals(connection.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This request has already been processed."
            );
        }

        connection.setStatus("REJECTED");

        return toResponse(connectionRepository.save(connection));
    }
}
