package com.example.tripsync.invitation.Dtos;

import com.example.tripsync.invitation.Entity.InvitationStatus;
import com.example.tripsync.trip.entity.TripMemberRole;

import java.time.LocalDateTime;

public record InvitationResponse(
        Long invitationId,
        Long tripId,
        String invitationEmail,
        TripMemberRole proposedRole,
        LocalDateTime expiresTime,
        InvitationStatus status,
        boolean emailSent,
        String inviteUrl,
        String message
) {
}
