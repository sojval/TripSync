package com.example.tripsync.itenary.Dtos;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record ActivityResponse(
        Long id,
        String title,
        String description,
        String location,
        LocalDateTime startTime,
        LocalDateTime endTime,
        BigDecimal estimatedCost,
        Integer displayOrder
) {
}
