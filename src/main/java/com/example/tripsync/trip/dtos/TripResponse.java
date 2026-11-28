package com.example.tripsync.trip.dtos;

import java.time.LocalDate;

public record TripResponse(
        Long id,
        String title,
        String destination,
        String description,
        LocalDate startDate,
        LocalDate endDate,
        Long ownerId,
        String ownername
) {
}
