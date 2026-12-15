package com.example.tripsync.AITripPlanner.Dtos;

import java.math.BigDecimal;

public record TripRequest(
        String destination,
        int numberOfDays,
        BigDecimal budget,
        String preferences
) {
}
