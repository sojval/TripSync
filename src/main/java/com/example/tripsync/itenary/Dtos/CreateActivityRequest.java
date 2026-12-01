package com.example.tripsync.itenary.Dtos;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import jakarta.websocket.OnMessage;
import jdk.jfr.MemoryAddress;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CreateActivityRequest(
        @NotBlank(message = "Activity title is required")
        @Size(max = 150)
        String title,
        @Size(max = 1000)
        String description,
        @Size(max = 200)
        String location,
        @NotNull(message = "start time is required")
        LocalDateTime startTime,
        @NotNull(message = "end time is required")
        LocalDateTime endtime,
        @PositiveOrZero(message = "estimated cost cannot be zero")
        BigDecimal estimatedCost,
        @PositiveOrZero(message = "display order cannot be negative")
        Integer displayOrder
) {
}
