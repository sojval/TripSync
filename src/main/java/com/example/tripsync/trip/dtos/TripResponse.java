package com.example.tripsync.trip.dtos;

import com.example.tripsync.trip.entity.TripMemberRole;
import java.time.LocalDate;

public record TripResponse(
        Long id,
        String title,
        String destination,
        String description,
        LocalDate startDate,
        LocalDate endDate,
        Long ownerId,
        String ownername,
        TripMemberRole currentUserRole
) {
}
