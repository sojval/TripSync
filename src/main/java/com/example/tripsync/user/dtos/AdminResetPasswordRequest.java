package com.example.tripsync.user.dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminResetPasswordRequest(
        @NotBlank(message = "new password is required")
        @Size(min = 8,max = 72,message = "password must be 8 to 72 character")
        String newPassword
) {
}
