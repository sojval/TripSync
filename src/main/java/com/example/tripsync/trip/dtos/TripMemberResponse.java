package com.example.tripsync.trip.dtos;

import com.example.tripsync.trip.entity.TripMemberRole;

import java.time.LocalDateTime;

public record TripMemberResponse(
        Long userId,
        String fullName,
        String email,
        TripMemberRole role,
        LocalDateTime joinedAt
) {
}
