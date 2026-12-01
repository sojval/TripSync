package com.example.tripsync.itenary.Controller;

import com.example.tripsync.itenary.Dtos.*;
import com.example.tripsync.itenary.Services.ItineraryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/trips/{tripId}/itineraries")
public class ItineraryController {
    private final ItineraryService itineraryService;
    @PostMapping
    public ItineraryResponse createItinerary(@PathVariable Long tripId, @Valid @RequestBody CreateItineraryRequest request, Authentication authentication){
        return itineraryService.createItinerary(tripId,authentication.getName(),request);
    }
    @GetMapping
    public List<ItineraryResponse> getItineraries(@PathVariable Long tripId, Authentication authentication){
        return itineraryService.getItinerary(tripId, authentication.getName());
    }
    @GetMapping("/{itineraryId}")
    public ItineraryResponse getItinerary(@PathVariable Long tripId,@PathVariable Long itineraryId,Authentication authentication){
        return itineraryService.getItinerary(tripId,itineraryId, authentication.getName());
    }
    @PutMapping("/{itineraryId}")
    public ItineraryResponse updateItinerary(
            @PathVariable Long tripId,
            @PathVariable Long itineraryId,
            Authentication authentication,
            @Valid @RequestBody UpdateItineraryRequest request){

        return itineraryService.updateItinerary(tripId,itineraryId, authentication.getName(),request);
    }
    @DeleteMapping("/{itineraryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItinerary(
            @PathVariable Long tripId,
            @PathVariable Long itineraryId,
            Authentication authentication
    ){
        itineraryService.deleteItinerary(tripId,itineraryId, authentication.getName());
    }
    @PostMapping("/{itineraryId}/activities")
    public ActivityResponse createActivity(@PathVariable Long tripId, @PathVariable Long itineraryId, @Valid @RequestBody CreateActivityRequest request ,Authentication authentication){
        return itineraryService.createActivity(tripId,itineraryId, authentication.getName(), request);
    }
    @GetMapping("/{itineraryId}/activities")
    public List<ActivityResponse> getActivities(
            @PathVariable Long tripId,
            @PathVariable Long itineraryId,
            Authentication authentication
    ){
        return itineraryService.getActivities(tripId,itineraryId,authentication.getName());
    }
    @PutMapping("/{itineraryId}/activities/{activityId}")
    public ActivityResponse updateActivity(
            @PathVariable Long tripId,
            @PathVariable Long itineraryId,
            Authentication authentication,
            @Valid @RequestBody UpdateActivityRequest request,
            @PathVariable Long activityId
    ){
        return itineraryService.updateActivity(tripId,itineraryId,activityId, authentication.getName(), request);
    }
    @DeleteMapping("/{itineraryId}/activities/{activityId}")
    public void deleteActivity(
            @PathVariable Long tripId,
            @PathVariable Long itineraryId,
            @PathVariable Long activityId,
            Authentication authentication

    ){
        itineraryService.deleteActivity(tripId,itineraryId,activityId, authentication.getName());
    }








}
