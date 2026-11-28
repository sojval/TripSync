package com.example.tripsync.user.dtos;

import com.example.tripsync.user.entity.AccountStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateUserStatusRequest(
        @NotNull(message = "Account status is required")
        AccountStatus status

) {
}
