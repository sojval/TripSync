package com.example.tripsync.itenary.Dtos;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateItineraryRequest(
        @NotNull(message = "itinery date is required")
        LocalDate date,
        @Size(max = 1000)
        String note
) {
}
