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
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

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
        return toTripResponse(savedTrip, TripMemberRole.OWNER);
    }
    @Transactional(readOnly = true)
    public List<TripResponse> getMyTrip(String authenticatedEmail){
        User user = getUserByEmail(authenticatedEmail);
        List<TripMembers> members = tripMemberRepository.findByUserId(user.getId());
        List<TripResponse> trips = new ArrayList<>(members.stream()
                .map(member -> toTripResponse(member.getTrip(), isOwner(member.getTrip(), user) ? TripMemberRole.OWNER : member.getRole()))
                .toList());
        Set<Long> visibleTripIds = new HashSet<>(trips.stream().map(TripResponse::id).toList());
        tripRepository.findByOwnerId(user.getId()).stream()
                .filter(trip -> visibleTripIds.add(trip.getId()))
                .map(trip -> toTripResponse(trip, TripMemberRole.OWNER))
                .forEach(trips::add);
        return trips;
    }
    public TripResponse getTripById(Long tripId,String authnticatedEmail){
        User user = getUserByEmail(authnticatedEmail);
        Trip trip = getTrip(tripId);
        if (isOwner(trip, user)) {
            return toTripResponse(trip, TripMemberRole.OWNER);
        }
        TripMembers membership = tripMemberRepository.findByTripIdAndUserId(tripId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "You are not a member of this trip"));
        return toTripResponse(trip, membership.getRole());

    }

    private void requireMembership(Long id, Long id1) {
        if(!tripMemberRepository.existsByTripIdAndUserId(id,id1)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"you are not memeber of this trip");
        }
    }
    private void requireOwnerShip(Trip trip,User user){
        if(!isOwner(trip, user)){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"only the trip owner can perform thsi action");
        }
    }
    private boolean isOwner(Trip trip, User user) {
        return trip.getOwner() != null && trip.getOwner().getId().equals(user.getId());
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
        return toTripResponse(tripRepository.save(trip), TripMemberRole.OWNER);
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
        Trip trip = getTrip(tripId);
        if (!isOwner(trip, user)) {
            requireMembership(tripId,user.getId());
        }
        List<TripMemberResponse> members = new ArrayList<>(tripMemberRepository.findByTripId(tripId)
                .stream()
                .map(member->new TripMemberResponse(
                        member.getUser().getId(),
                        member.getUser().getFullName(),
                        member.getUser().getEmail(),
                        isOwner(trip, member.getUser()) ? TripMemberRole.OWNER : member.getRole(),
                        member.getJoinedAt()
                )).toList());
        if (members.stream().noneMatch(member -> member.userId().equals(trip.getOwner().getId()))) {
            User owner = trip.getOwner();
            members.add(0, new TripMemberResponse(owner.getId(), owner.getFullName(), owner.getEmail(), TripMemberRole.OWNER, null));
        }
        return members;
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


    private TripResponse toTripResponse(Trip trip, TripMemberRole currentUserRole) {
        return new TripResponse(
                trip.getId(),
                trip.getTitle(),
                trip.getDescription(),
                trip.getDestination(),
                trip.getStartDate(),
                trip.getEndDate(),
                trip.getOwner().getId(),
                trip.getOwner().getFullName(),
                currentUserRole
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
