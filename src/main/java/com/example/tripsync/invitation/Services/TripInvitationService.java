package com.example.tripsync.invitation.Services;

import com.example.tripsync.invitation.Dtos.InvitationResponse;
import com.example.tripsync.invitation.Dtos.InviteMemberRequest;
import com.example.tripsync.invitation.Entity.InvitationStatus;
import com.example.tripsync.invitation.Entity.TripInvitation;
import com.example.tripsync.invitation.Repository.TripInvitationRepository;
import com.example.tripsync.notification.Entity.TripNotification;
import com.example.tripsync.notification.Entity.TripNotificationType;
import com.example.tripsync.notification.Service.TripNotificationService;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.entity.TripMemberRole;
import com.example.tripsync.trip.entity.TripMembers;
import com.example.tripsync.trip.repository.TripMemberRepository;
import com.example.tripsync.trip.repository.TripRepository;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
public class TripInvitationService {
    private final TripInvitationRepository tripInvitationRepository;
    private final TripRepository tripRepository;
    private final UserRepository userRepository;
    private final InvitationEmailService emailService;
    private final TripMemberRepository tripMemberRepository;
    private final TripNotificationService tripNotificationService;
    @Value("${app.invitation.expiration-hours}")
    private int expirationHours;
    private final SecureRandom secureRandom = new SecureRandom();
    @Transactional
    public InvitationResponse inviteMember(Long tripId, InviteMemberRequest request,String authenticatedEmail) {
        User inviter = getUser(authenticatedEmail);
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found"));
        if (trip.getOwner() == null || !trip.getOwner().getId().equals(inviter.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the trip owner can invite the member");
        }
        String inviteeEmail = request.email().trim();
        if (inviteeEmail.equalsIgnoreCase(inviter.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot invite yourself");

        }
        if (request.role() == TripMemberRole.OWNER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot invite yourself");
        }
        User existingUser = userRepository.findByEmail(inviteeEmail)
                .orElse(null);
        if (existingUser != null && tripMemberRepository.existsByTripIdAndUserId(tripId, existingUser.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User is already a member of this trip");
        }
        boolean pendingInvitation = tripInvitationRepository.existsByTripIdAndInviteEmailIgnoreCaseAndStatus(tripId, inviteeEmail, InvitationStatus.PENDING);
        if (pendingInvitation) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pending invitation already exists for this email");
        }
        String rawToken = generateToken();
        TripInvitation invitation = new TripInvitation();
        invitation.setTrip(trip);
        invitation.setInvitedBy(inviter);
        invitation.setInviteEmail(inviteeEmail);
        invitation.setProposedRole(request.role());
        invitation.setStatus(InvitationStatus.PENDING);
        invitation.setExpiredAt(LocalDateTime.now().plusHours(expirationHours));
        invitation.setTokenHash(hashToken(rawToken));
        TripInvitation savedInvitation = tripInvitationRepository.save(invitation);
        emailService.sendInvitation(inviteeEmail,trip.getTitle(),rawToken);
        if(existingUser!= null){
            tripNotificationService.createNotification(
                    existingUser,
                    trip,
                    TripNotificationType.INVITATION_RECEIVED,
                    "New trip invitation",
                    "You have been invited to join the trip:"+trip.getTitle()
            );
        }
        return toResponse(savedInvitation);
    }
    @Transactional
    public InvitationResponse acceptInvitation(String token,String authenticatedEmail){
        User user = getUser(authenticatedEmail);
        TripInvitation invitation = getInvitationByToken(token);
        validateInvitation(invitation,user);
        Trip trip = invitation.getTrip();
        if(tripMemberRepository.existsByTripIdAndUserId(trip.getId(), user.getId())){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"You are already a member of this trip");
        }
        TripMembers members = new TripMembers();
        members.setRole(invitation.getProposedRole());
        members.setTrip(trip);
        members.setUser(user);
        tripMemberRepository.save(members);
        invitation.setStatus(InvitationStatus.ACCEPTED);
        TripInvitation savedInvitation = tripInvitationRepository.save(invitation);
        tripNotificationService.createNotification(
                trip.getOwner(),
                trip,
                TripNotificationType.INVITATION_ACCEPTED,
                "Invitation accepted",
                user.getFullName()+"accepted the invitation for trip:"+trip.getTitle()
        );
        return toResponse(savedInvitation);
    }



    @Transactional
    public InvitationResponse rejectInvitation(String token,String authenticatedEmail){
        User user = getUser(authenticatedEmail);
        TripInvitation invitation = getInvitationByToken(token);
        validateInvitation(invitation,user);
        invitation.setStatus(InvitationStatus.REJECTED);
        TripInvitation savedInvitation = tripInvitationRepository.save(invitation);
        Trip trip= invitation.getTrip();
        tripNotificationService.createNotification(
                trip.getOwner(),
                trip,
                TripNotificationType.INVITATION_REJECTED,
                "Invitation rejected",
                user.getFullName()+"rejected the invitation for trip:"+trip.getTitle()
        );
        return toResponse(savedInvitation);
    }
    private User getUser(String email){
        return userRepository.findByEmail(email)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));
    }
    private TripInvitation getInvitationByToken(String token){
        if(token == null || token.isBlank()){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invitation token is required");
        }
        String tokenHash = hashToken(token);
        return tripInvitationRepository.findByTokenHash(tokenHash)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Invalid invitation token"));
    }
    private void validateInvitation(TripInvitation invitation,User user){
        if(invitation.getInviteEmail().equalsIgnoreCase(user.getEmail())){
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,"this invitation belongs to another email address");
        }
        if(invitation.getStatus() != InvitationStatus.PENDING){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"Invitation has already been processed");
        }
        if(!invitation.getExpiredAt().isAfter(LocalDateTime.now())){
            throw new ResponseStatusException(HttpStatus.GONE,"Invitation has expired");
        }
    }
    private String generateToken(){
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
    private String hashToken(String token){
        try{
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        }
        catch (NoSuchAlgorithmException exception){
            throw new IllegalStateException("SHA-256 algorithm is unavailable");
        }
    }
    private InvitationResponse toResponse(TripInvitation invitation) {
        return new InvitationResponse(
                invitation.getId(),
                invitation.getTrip().getId(),
                invitation.getInviteEmail(),
                invitation.getProposedRole(),
                invitation.getExpiredAt(),
                invitation.getStatus()
        );
    }






}
