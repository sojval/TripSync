package com.example.tripsync.trip.dtos;

import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.entity.TripMemberRole;
import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleRequest(
        @NotNull(message = "member role is required")
        TripMemberRole role

) {
}
