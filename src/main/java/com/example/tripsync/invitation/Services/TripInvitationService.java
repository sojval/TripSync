package com.example.tripsync.invitation.Services;

import com.example.tripsync.invitation.Dtos.InvitationResponse;
import com.example.tripsync.invitation.Dtos.InviteMemberRequest;
import com.example.tripsync.invitation.Entity.InvitationStatus;
import com.example.tripsync.invitation.Entity.TripInvitation;
import com.example.tripsync.invitation.Repository.TripInvitationRepository;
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
import java.util.Locale;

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

    @Value("${app.invitation.email-required:false}")
    private boolean emailRequired;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public InvitationResponse inviteMember(Long tripId, InviteMemberRequest request, String authenticatedEmail) {
        User inviter = getUser(authenticatedEmail);
        Trip trip = tripRepository.findById(tripId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Trip not found"));

        if (trip.getOwner() == null || !trip.getOwner().getId().equals(inviter.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the trip owner can invite members");
        }

        String inviteeEmail = normalizeEmail(request.email());
        if (inviteeEmail.equalsIgnoreCase(inviter.getEmail())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot invite yourself");
        }
        if (request.role() == TripMemberRole.OWNER) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot invite a member as OWNER");
        }

        User existingUser = userRepository.findByEmailIgnoreCase(inviteeEmail).orElse(null);
        if (existingUser != null && tripMemberRepository.existsByTripIdAndUserId(tripId, existingUser.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User is already a member of this trip");
        }

        // Replace any older pending invites for this trip + email.
        tripInvitationRepository
                .findByTripIdAndInviteEmailIgnoreCaseAndStatus(tripId, inviteeEmail, InvitationStatus.PENDING)
                .forEach(existing -> {
                    existing.setStatus(InvitationStatus.CANCELLED);
                    tripInvitationRepository.save(existing);
                });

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
        String inviteUrl = emailService.buildInviteUrl(tripId, rawToken);
        boolean emailSent = false;

        if (existingUser != null) {
            // Existing app users get an in-app notification with Accept/Decline.
            String ownerName = trip.getOwner() != null ? trip.getOwner().getFullName() : "Trip owner";
            tripNotificationService.createNotification(
                    existingUser,
                    trip,
                    TripNotificationType.INVITATION_RECEIVED,
                    "Trip invitation",
                    ownerName + " invited you to join \"" + trip.getTitle() + "\" as "
                            + request.role().name().toLowerCase(Locale.ROOT) + ".",
                    savedInvitation.getId()
            );
        } else {
            // New users get an email invite link.
            emailSent = emailService.sendInvitation(inviteeEmail, trip.getTitle(), tripId, rawToken);
            if (!emailSent && emailRequired) {
                emailService.requireSentOrThrow(false);
            }
        }

        String message;
        if (existingUser != null) {
            message = "Invitation sent to " + inviteeEmail + " as an in-app notification.";
        } else if (emailSent) {
            message = "Invitation email sent to " + inviteeEmail;
        } else {
            message = "Invitation created. Email could not be sent — share this invite link instead.";
        }

        return toResponse(savedInvitation, emailSent, existingUser == null ? inviteUrl : null, message);
    }

    @Transactional
    public InvitationResponse acceptInvitation(String token, String authenticatedEmail) {
        return finalizeAccept(getInvitationByToken(token), getUser(authenticatedEmail));
    }

    @Transactional
    public InvitationResponse rejectInvitation(String token, String authenticatedEmail) {
        return finalizeReject(getInvitationByToken(token), getUser(authenticatedEmail));
    }

    @Transactional
    public InvitationResponse acceptInvitationById(Long invitationId, String authenticatedEmail) {
        TripInvitation invitation = tripInvitationRepository.findById(invitationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invitation not found"));
        return finalizeAccept(invitation, getUser(authenticatedEmail));
    }

    @Transactional
    public InvitationResponse rejectInvitationById(Long invitationId, String authenticatedEmail) {
        TripInvitation invitation = tripInvitationRepository.findById(invitationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invitation not found"));
        return finalizeReject(invitation, getUser(authenticatedEmail));
    }

    private InvitationResponse finalizeAccept(TripInvitation invitation, User user) {
        validateInvitation(invitation, user);

        Trip trip = invitation.getTrip();
        if (tripMemberRepository.existsByTripIdAndUserId(trip.getId(), user.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You are already a member of this trip");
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
                user.getFullName() + " accepted the invitation for trip: " + trip.getTitle()
        );

        return toResponse(savedInvitation, false, null, "Invitation accepted");
    }

    private InvitationResponse finalizeReject(TripInvitation invitation, User user) {
        validateInvitation(invitation, user);

        invitation.setStatus(InvitationStatus.REJECTED);
        TripInvitation savedInvitation = tripInvitationRepository.save(invitation);

        Trip trip = invitation.getTrip();
        tripNotificationService.createNotification(
                trip.getOwner(),
                trip,
                TripNotificationType.INVITATION_REJECTED,
                "Invitation rejected",
                user.getFullName() + " rejected the invitation for trip: " + trip.getTitle()
        );

        return toResponse(savedInvitation, false, null, "Invitation declined");
    }

    private User getUser(String email) {
        String normalized = normalizeEmail(email);
        return userRepository.findByEmailIgnoreCase(normalized)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private TripInvitation getInvitationByToken(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invitation token is required");
        }
        String tokenHash = hashToken(token);
        return tripInvitationRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid invitation token"));
    }

    private void validateInvitation(TripInvitation invitation, User user) {
        // Invitee must match the logged-in user.
        if (!invitation.getInviteEmail().equalsIgnoreCase(user.getEmail())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "This invitation belongs to another email address"
            );
        }
        if (invitation.getStatus() != InvitationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Invitation has already been processed");
        }
        if (!invitation.getExpiredAt().isAfter(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Invitation has expired");
        }
    }

    private String normalizeEmail(String email) {
        if (email == null) {
            return "";
        }
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String generateToken() {
        byte[] bytes = new byte[32];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException("SHA-256 algorithm is unavailable");
        }
    }

    private InvitationResponse toResponse(
            TripInvitation invitation,
            boolean emailSent,
            String inviteUrl,
            String message
    ) {
        return new InvitationResponse(
                invitation.getId(),
                invitation.getTrip().getId(),
                invitation.getInviteEmail(),
                invitation.getProposedRole(),
                invitation.getExpiredAt(),
                invitation.getStatus(),
                emailSent,
                inviteUrl,
                message
        );
    }
}
