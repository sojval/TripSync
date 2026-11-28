package com.example.tripsync.user.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(
        @NotBlank(message = "Curent password is required")
        String currentPassword,
        @NotBlank(message = "new password is required")
        @Size(min = 8,max = 72,message = "password must be between 8 and 72 character")
        String newPassword
) {
}
