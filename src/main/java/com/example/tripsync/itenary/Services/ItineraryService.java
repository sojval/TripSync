package com.example.tripsync.itenary.Services;

import com.example.tripsync.itenary.Dtos.*;
import com.example.tripsync.itenary.Entity.Activity;
import com.example.tripsync.itenary.Entity.Itinerary;
import com.example.tripsync.itenary.Repository.ActivityRepository;
import com.example.tripsync.itenary.Repository.ItineraryRepository;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.repository.TripMemberRepository;
import com.example.tripsync.trip.repository.TripRepository;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.AccessDeniedException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional
public class ItineraryService {
    private final ActivityRepository activityRepository;
    private final ItineraryRepository itineraryRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final TripMemberRepository tripMembersRepository;

    public ItineraryResponse createItinerary(Long tripId, String authenticatedEmail, CreateItineraryRequest request){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);
        canEditTrip(trip,user);
        LocalDate date = request.date();
        if(itineraryRepository.existsByTripIdAndItineraryDate(tripId,date)){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"An itinerary already exits for this date");
        }
        Itinerary itinerary = new Itinerary();
        itinerary.setTrip(trip);
        itinerary.setItineraryDate(date);
        itinerary.setNotes(request.note());
        Itinerary saved = itineraryRepository.save(itinerary);
        return toItineraryResponse(saved);
    }
    @Transactional(readOnly = true)
    public ItineraryResponse getItinerary(Long tripId,Long itineraryId,String authenticatedEmail){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);

        requiresCanEdit(trip,user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        return toItineraryResponse(itinerary);
    }

    @Transactional(readOnly = true)
    public List<ItineraryResponse> getItinerary(Long tripId, String authenticatedEmail){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requireTripAccess(trip,user);
        return itineraryRepository.findByTripOrderByItineraryDateAsc(trip)
                .stream()
                .map(this::toItineraryResponse)
                .toList();
    }
    public ItineraryResponse updateItinerary(Long tripId, Long itineraryId, String authenticatedEmail, UpdateItineraryRequest request){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);

        requiresCanEdit(trip,user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        if(itineraryRepository.existsByTripIdAndItineraryDateAndIdNot(tripId,request.date(),itineraryId)){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"An itinerary already exits");
        }
        itinerary.setItineraryDate(request.date());
        itinerary.setNotes(request.note());
        itinerary.setTrip(trip);
        return toItineraryResponse(itineraryRepository.save(itinerary));
    }
    public void deleteItinerary(Long tripId, Long itineraryId, String authenticatedEmail ){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);

        requiresCanEdit(trip,user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        itineraryRepository.delete(itinerary);
    }
    public ActivityResponse createActivity(Long tripId, Long itineraryId, String authenticatedEmail, CreateActivityRequest request){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requiresCanEdit(trip, user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        validateActivityTime(request.startTime(),request.endtime());
        Activity activity = new Activity();
        activity.setItinerary(itinerary);
        activity.setTitle(request.title());
        activity.setDescription(request.description());
        activity.setLocation(request.location());
        activity.setStartTime(request.startTime());
        activity.setEndTime(request.endtime());
        activity.setEstimatedCost(request.estimatedCost());
        activity.setDisplayOrder(request.displayOrder());
        return toActivityResponse(activityRepository.save(activity));
    }
    public ActivityResponse updateActivity(Long tripId,Long itineraryId,Long activityId,String authenticatedEmail,UpdateActivityRequest request){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);

        requiresCanEdit(trip,user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        Activity activity = activityRepository.findByIdAndItineraryId(activityId,itineraryId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Activity not found"));
        validateActivityTime(request.startTime(),request.endTime());
        activity.setTitle(request.title());
        activity.setDescription(request.description());
        activity.setLocation(request.location());
        activity.setStartTime(request.startTime());
        activity.setEndTime(request.endTime());
        activity.setEstimatedCost(request.estimatedCost());
        activity.setDisplayOrder(request.displayOrder());
        return toActivityResponse(activityRepository.save(activity));
    }
    public void deleteActivity(Long tripId,Long itineraryId,Long activityId,String authenticatedEmail){
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);

        requiresCanEdit(trip,user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        Activity activity = activityRepository.findByIdAndItineraryId(activityId,itineraryId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Activity not found"));
        activityRepository.delete(activity);
    }

    private User getUser(String email){
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        return userRepository.findByEmail(normalizedEmail).orElseThrow(()->
                new ResponseStatusException(HttpStatus.UNAUTHORIZED,"authenticated user not found")
        );
    }
    private Trip getTrip(Long tripId){
        return tripRepository.findById(tripId)
                .orElseThrow(()->
                        new ResponseStatusException(HttpStatus.NOT_FOUND,"Trip not found"));
    }
    private Itinerary getItineraryForTrip(Long tripId,Long itineraryId){
        Itinerary itinerary = itineraryRepository.findById(itineraryId)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Itinerary Not found"));
        if(!itinerary.getTrip().getId().equals(tripId)){
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,"itinerary not found");
        }
        return itinerary;
    }
    private void validateActivityTime(LocalDateTime startTime,LocalDateTime endTime){
        if(!endTime.isAfter(startTime)){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Activity end time must be after start time");
        }
    }
    private ItineraryResponse toItineraryResponse(Itinerary itinerary){
        List<ActivityResponse> activityResponses =  activityRepository.findByItineraryIdOrderByDisplayOrderAsc(itinerary.getId())
                .stream().map(this::toActivityResponse)
                .toList();
        return new ItineraryResponse(itinerary.getId(),itinerary.getTrip().getId(),itinerary.getItineraryDate(),itinerary.getNotes(),activityResponses);
    }
    private ActivityResponse toActivityResponse(Activity activity){
        return new ActivityResponse(
                activity.getId(),
                activity.getTitle(),
                activity.getDescription(),
                activity.getLocation(),
                activity.getStartTime(),
                activity.getEndTime(),
                activity.getEstimatedCost(),
                activity.getDisplayOrder());
    }
    private void requireTripAccess(Trip trip,User user){
        if(!canAccessTrip(trip,user)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You do not have access to this trip");
        }
    }
    private void requiresCanEdit(Trip trip,User user){
        if(!canEditTrip(trip,user)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"You do not have permission to added to this trip");
        }
    }

    private boolean canEditTrip(Trip trip, User user) {
        if(trip.getOwner()!= null && trip.getOwner().getId().equals(user.getId())){
            return true;
        }
        return tripMembersRepository.existsByTripIdAndUserId(trip.getId(),user.getId());
    }

    private boolean canAccessTrip(Trip trip,User user){
        if(trip.getOwner().getId().equals(user.getId())){
            return true;
        }
        return tripMembersRepository.existsByTripIdAndUserId(trip.getId(),user.getId());
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> getActivities(Long tripId, Long itineraryId, String authenticatedEmail) {
        User user = getUser(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requireTripAccess(trip,user);
        Itinerary itinerary = getItineraryForTrip(tripId,itineraryId);
        return activityRepository.findByItineraryIdOrderByDisplayOrderAsc(itineraryId)
                .stream()
                .map(this::toActivityResponse)
                .toList();
    }
}
