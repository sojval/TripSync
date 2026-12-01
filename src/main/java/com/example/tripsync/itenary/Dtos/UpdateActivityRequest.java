package com.example.tripsync.itenary.Dtos;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record UpdateActivityRequest(
        @NotNull(message = "activity title is required")
        String title,
        @Size(max = 1000)
        String description,
        @Size(max = 100)
        String location,
        @NotNull(message = "start time is required")
        LocalDateTime startTime,
        @NotNull(message = "end time is required")
        LocalDateTime endTime,
        @PositiveOrZero(message = "estimated cost cannot be zero")
        BigDecimal estimatedCost,
        @PositiveOrZero(message = "display order cannot be negative")
        Integer displayOrder
) {
}
