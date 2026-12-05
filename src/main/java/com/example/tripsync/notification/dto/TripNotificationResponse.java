package com.example.tripsync.notification.dto;

import com.example.tripsync.notification.Entity.TripNotificationType;

import java.time.LocalDateTime;

public record TripNotificationResponse(
        Long id,
        Long tripId,
        TripNotificationType type,
        String title,
        String message, boolean read, LocalDateTime createdAt
        ){

}
