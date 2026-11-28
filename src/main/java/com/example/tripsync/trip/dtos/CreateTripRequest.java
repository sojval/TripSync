package com.example.tripsync.trip.dtos;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.cglib.core.Local;

import java.time.LocalDate;

public record CreateTripRequest(
        @NotBlank(message = "trip name is required")
        @Size(max = 150)
        String title,
        @Size(max = 1000)
        String description,
        @NotBlank(message = "destination is required")
        @Size(max = 200)
        String destination,
        @NotNull(message = "start date is required")
        LocalDate startDate,
        LocalDate endDate

) {
}
