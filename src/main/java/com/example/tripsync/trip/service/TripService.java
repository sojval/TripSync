package com.example.tripsync.trip.service;

import com.example.tripsync.common.exception.ResourceNotFoundException;
import com.example.tripsync.trip.dtos.*;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.entity.TripMemberRole;
import com.example.tripsync.trip.entity.TripMembers;
import com.example.tripsync.trip.repository.TripMemberRepository;
import com.example.tripsync.trip.repository.TripRepository;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class TripService {
    private final UserRepository userRepository;
    private final TripRepository tripRepository;
    private final TripMemberRepository tripMemberRepository;

    public TripResponse createTrip(String authenticatedEmail , CreateTripRequest request){
        validateDates(request.startDate(),request.endDate());
        User owner = getUserByEmail(authenticatedEmail);
        Trip trip = new Trip();
        trip.setTitle(request.title().trim());
        trip.setDescription(request.description().trim());
        trip.setDestination(request.destination().trim());
        trip.setStartDate(request.startDate());
        trip.setEndDate(request.endDate());
        trip.setOwner(owner);
        Trip savedTrip = tripRepository.save(trip);
        TripMembers ownerMemberShip = new TripMembers();
        ownerMemberShip.setTrip(savedTrip);
        ownerMemberShip.setUser(owner);
        ownerMemberShip.setRole(TripMemberRole.OWNER);
        ownerMemberShip.setJoinedAt(LocalDateTime.now());
        tripMemberRepository.save(ownerMemberShip);
        return toTripResponse(savedTrip);
    }
    @Transactional(readOnly = true)
    public List<TripResponse> getMyTrip(String authenticatedEmail){
        User user = getUserByEmail(authenticatedEmail);
        List<TripMembers> members = tripMemberRepository.findByUserId(user.getId());
        return members.stream()
                .map(TripMembers::getTrip)
                .distinct()
                .map(this::toTripResponse)
                .toList();
    }
    public TripResponse getTripById(Long tripId,String authnticatedEmail){
        User user = getUserByEmail(authnticatedEmail);
        Trip trip = getTrip(tripId);
        requireMembership(trip.getId(),user.getId());
        return toTripResponse(trip);

    }

    private void requireMembership(Long id, Long id1) {
        if(!tripMemberRepository.existsByTripIdAndUserId(id,id1)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"you are not memeber of this trip");
        }
    }
    private void requireOwnerShip(Trip trip,User user){
        boolean isOwner = trip.getOwner().getId().equals(user.getId());
        if(!isOwner){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"only the trip owner can perform thsi action");
        }
    }
    public TripResponse updateTrip(Long tripId, String authenticatedEmail, UpdateTripRequest request){
        validateDates(request.startDate(),request.endDate());
        User user = getUserByEmail(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requireOwnerShip(trip,user);
        trip.setTitle(request.title().trim());
        trip.setDescription(request.description());
        trip.setStartDate(request.startDate());
        trip.setEndDate(request.endDate());
        trip.setDestination(request.destination());
        return toTripResponse(tripRepository.save(trip));
    }

    public void deleteTrip(Long tripId,String authenticatedEmail){
        User user = getUserByEmail(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requireOwnerShip(trip,user);
        tripMemberRepository.deleteAll(tripMemberRepository.findByTripId(tripId));
        tripRepository.delete(trip);
    }
    @Transactional(readOnly = true)
    public List<TripMemberResponse> getMembers(Long tripId,String authenticatedEmail){
        User user = getUserByEmail(authenticatedEmail);
        getTrip(tripId);
        requireMembership(tripId,user.getId());
        return tripMemberRepository.findByTripId(tripId)
                .stream()
                .map(member->new TripMemberResponse(
                        member.getUser().getId(),
                        member.getUser().getFullName(),
                        member.getUser().getEmail(),
                        member.getRole(),
                        member.getJoinedAt()
                )).toList();
    }
    public TripMemberResponse updateMemberRole(Long tripId, Long targetUserId, String authenticatedEmail,UpdateMemberRoleRequest request){
        User actor = getUserByEmail(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requireOwnerShip(trip,actor);
        if(request.role() == TripMemberRole.OWNER){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Owner role cannot be assigned through the member");

        }
        TripMembers target = tripMemberRepository.findByTripIdAndUserId(tripId,targetUserId)
                .orElseThrow(()->new ResourceNotFoundException("trip member not found "));
        if(target.getRole() == TripMemberRole.OWNER){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"The owner role cannot be changed here");
        }
        target.setRole(request.role());
        TripMembers saved = tripMemberRepository.save(target);
        return toMemberResponse(saved);
    }
    public void removeMember(Long tripId,Long targetUserId,String authenticatedEmail){
        User actor = getUserByEmail(authenticatedEmail);
        Trip trip = getTrip(tripId);
        requireOwnerShip(trip,actor);
        TripMembers target = tripMemberRepository.findByTripIdAndUserId(tripId,targetUserId)
                .orElseThrow(()->new ResourceNotFoundException(
                        "Trip member not found"
                ));
        if(target.getRole() == TripMemberRole.OWNER){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Trip owner cannot be removed");
        }
    }


    private Trip getTrip(Long tripId){
        return tripRepository.findById(tripId)
                .orElseThrow(()->new ResourceNotFoundException(
                       "trip not found"
                ));
    }


    private TripResponse toTripResponse(Trip trip) {
        return new TripResponse(
                trip.getId(),
                trip.getTitle(),
                trip.getDescription(),
                trip.getDestination(),
                trip.getStartDate(),
                trip.getEndDate(),
                trip.getOwner().getId(),
                trip.getOwner().getFullName()
        );
    }
    private TripMemberResponse toMemberResponse(TripMembers members){
        return new TripMemberResponse(
                members.getUser().getId(),
                members.getUser().getFullName(),
                members.getUser().getEmail(),
                members.getRole(),
                members.getJoinedAt()
        );
    }
    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(()->new ResourceNotFoundException(
                        "Authenticated user not found"
                ));
    }

    private void validateDates(@NotNull(message = "start date is required") LocalDate startDate, LocalDate endDate) {
        if(endDate.isBefore(startDate)){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"End date cannot be before startDate");

        }
    }

}
