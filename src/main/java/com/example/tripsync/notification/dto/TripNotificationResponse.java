package com.example.tripsync.notification.dto;

import com.example.tripsync.invitation.Entity.InvitationStatus;
import com.example.tripsync.notification.Entity.TripNotificationType;
import com.example.tripsync.trip.entity.TripMemberRole;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TripNotificationResponse(
        Long id,
        Long tripId,
        String tripTitle,
        String tripDestination,
        LocalDate startDate,
        LocalDate endDate,
        String ownerName,
        TripNotificationType type,
        String title,
        String message,
        boolean read,
        LocalDateTime createdAt,
        Long invitationId,
        TripMemberRole proposedRole,
        InvitationStatus invitationStatus,
        boolean canRespond
) {
}
