package com.example.tripsync.AITripPlanner.Dtos;

public record TripPlanningResponse(
        TripRequest request,
        ResearchResult research,
        BudgetResult budget,
        ItineraryResult itinerary,
        ReviewResult review,
        String status
) {
}
