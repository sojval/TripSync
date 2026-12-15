package com.example.tripsync.AITripPlanner.Dtos;

import java.util.List;

public record ResearchResult(
        List<String> attractions,
        List<String> travelTips,
        List<String> foodOptions
) {
}
