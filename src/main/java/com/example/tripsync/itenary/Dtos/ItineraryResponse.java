package com.example.tripsync.itenary.Dtos;

import com.example.tripsync.trip.entity.Activity;

import java.time.LocalDate;
import java.util.List;

public record ItineraryResponse(
        Long id,
        Long tripId,
        LocalDate date,
        String note,
        List<ActivityResponse> activities
) {
}
