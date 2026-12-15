package com.example.tripsync.AITripPlanner.Controller;

import com.example.tripsync.AITripPlanner.Dtos.TripPlanningResponse;
import com.example.tripsync.AITripPlanner.Dtos.TripRequest;
import com.example.tripsync.AITripPlanner.Service.Impl.TripPlanningOrchestrator;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/trips/ai")
@RequiredArgsConstructor
public class AITripPlannerController {

    private final TripPlanningOrchestrator orchestrator;


    @PostMapping("/plan")
    public ResponseEntity<TripPlanningResponse> plan(
            @RequestBody TripRequest request
    ) {
        TripPlanningResponse response =
                orchestrator.plan(request);

        return ResponseEntity.ok(response);
    }
}
