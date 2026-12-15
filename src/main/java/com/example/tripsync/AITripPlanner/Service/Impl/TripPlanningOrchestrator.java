package com.example.tripsync.AITripPlanner.Service.Impl;

import com.example.tripsync.AITripPlanner.Dtos.*;
import lombok.RequiredArgsConstructor;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.logging.Logger;

@Service
public class TripPlanningOrchestrator {
    public TripPlanningOrchestrator(ResearchAgent researchAgent, BudgetAgent budgetAgent, ItineraryAgent itineraryAgent, ReviewAgent reviewAgent) {
        this.researchAgent = researchAgent;
        this.budgetAgent = budgetAgent;
        this.itineraryAgent = itineraryAgent;
        this.reviewAgent = reviewAgent;
    }

    private final ResearchAgent researchAgent;
    private final BudgetAgent budgetAgent;
    private final ItineraryAgent itineraryAgent;
    private final ReviewAgent reviewAgent;


    public TripPlanningResponse plan(TripRequest request){
        TripState state = TripState.start(request);

        ResearchResult research = researchAgent.execute(request);
        state = state.withResearch(research);

        BudgetResult budget = budgetAgent.execute(state);
        state = state.withBudget(budget);

        if (!budget.withinBudget()) {
            ReviewResult review = new ReviewResult(
                    false,
                    "The proposed trip exceeds the available budget.",
                    List.of(
                            "Estimated trip cost is higher than "
                                    + "the requested budget."
                    ),
                    List.of(
                            "Reduce accommodation cost",
                            "Remove lower-priority activities",
                            "Use public transport"
                    )
            );

            return new TripPlanningResponse(
                    request,
                    research,
                    budget,
                    null,
                    review,
                    "BUDGET_EXCEEDED"
            );
        }
        ItineraryResult itinerary = itineraryAgent.execute(state);
        state = state.withItinerary(itinerary);

        ReviewResult review =
                reviewAgent.execute(state);

        return new TripPlanningResponse(
                request,
                research,
                budget,
                itinerary,
                review,
                review.valid()
                        ? "COMPLETED"
                        : "REVIEW_FAILED"
        );
    }

}
