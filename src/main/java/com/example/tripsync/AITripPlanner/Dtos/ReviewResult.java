package com.example.tripsync.AITripPlanner.Dtos;

import java.util.List;

public record ReviewResult(
        boolean valid,
        String summary,
        List<String> issues,
        List<String> recommendations
) {
}
