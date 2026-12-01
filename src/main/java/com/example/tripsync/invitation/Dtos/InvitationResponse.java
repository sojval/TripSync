package com.example.tripsync.invitation.Dtos;

import com.example.tripsync.trip.entity.TripMemberRole;

import java.time.LocalDateTime;

public record InvitationResponse(
        Long invitationId,
        Long tripId,
        String invitationEmail,
        TripMemberRole proposedRole,
        LocalDateTime expiresTime,
        String token
) {
}
