
package com.careerswap.dto;

import jakarta.validation.constraints.Size;

public class ProjectApplicationRequest {

    @Size(max = 500, message = "Message cannot exceed 500 characters")
    private String message;

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
