package com.example.tripsync.user.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateUSerRequest(
        @NotBlank(message = "full name is required")
        @Size(max = 100)
        String fullName,
        @NotBlank(message = "Invalid email format")
        @Size(max = 100)
        String email
) {
}
