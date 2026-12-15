package com.example.tripsync.notification.Service;

import com.example.tripsync.invitation.Entity.InvitationStatus;
import com.example.tripsync.invitation.Entity.TripInvitation;
import com.example.tripsync.invitation.Repository.TripInvitationRepository;
import com.example.tripsync.notification.Entity.TripNotification;
import com.example.tripsync.notification.Entity.TripNotificationType;
import com.example.tripsync.notification.Repository.TripNotificationRepository;
import com.example.tripsync.notification.dto.TripNotificationResponse;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.trip.entity.TripMemberRole;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class TripNotificationService {
    private final TripNotificationRepository tripNotificationRepository;
    private final TripInvitationRepository tripInvitationRepository;
    private final UserRepository userRepository;

    public void createNotification(
            User recipient,
            Trip trip,
            TripNotificationType type,
            String title,
            String message
    ) {
        createNotification(recipient, trip, type, title, message, null);
    }

    public void createNotification(
            User recipient,
            Trip trip,
            TripNotificationType type,
            String title,
            String message,
            Long invitationId
    ) {
        TripNotification tripNotification = new TripNotification();
        tripNotification.setRecipient(recipient);
        tripNotification.setTitle(title);
        tripNotification.setTrip(trip);
        tripNotification.setMessage(message);
        tripNotification.setType(type);
        tripNotification.setRead(false);
        tripNotification.setInvitationId(invitationId);
        tripNotificationRepository.save(tripNotification);
    }

    @Transactional(readOnly = true)
    public List<TripNotificationResponse> getMyNotification(String email) {
        User user = getUser(email);
        return tripNotificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TripNotificationResponse markAsRead(Long notificationId, String email) {
        User user = getUser(email);
        TripNotification notification = tripNotificationRepository.findByIdAndRecipientId(notificationId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        notification.setRead(true);
        return toResponse(tripNotificationRepository.save(notification));
    }

    /**
     * Validates that this notification is an actionable invitation for the current user.
     * @return invitation id linked to the notification
     */
    @Transactional
    public Long requireActionableInvitationId(Long notificationId, String email) {
        User user = getUser(email);
        TripNotification notification = tripNotificationRepository.findByIdAndRecipientId(notificationId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));

        if (notification.getType() != TripNotificationType.INVITATION_RECEIVED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This notification is not an invitation");
        }
        if (notification.getInvitationId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invitation reference is missing");
        }

        notification.setRead(true);
        tripNotificationRepository.save(notification);
        return notification.getInvitationId();
    }

    private TripNotificationResponse toResponse(TripNotification notification) {
        Trip trip = notification.getTrip();
        String ownerName = trip.getOwner() != null ? trip.getOwner().getFullName() : null;

        Long invitationId = notification.getInvitationId();
        TripMemberRole proposedRole = null;
        InvitationStatus invitationStatus = null;
        boolean canRespond = false;

        if (invitationId != null) {
            TripInvitation invitation = tripInvitationRepository.findById(invitationId).orElse(null);
            if (invitation != null) {
                proposedRole = invitation.getProposedRole();
                invitationStatus = invitation.getStatus();
                canRespond = notification.getType() == TripNotificationType.INVITATION_RECEIVED
                        && invitationStatus == InvitationStatus.PENDING
                        && invitation.getExpiredAt() != null
                        && invitation.getExpiredAt().isAfter(LocalDateTime.now());
            }
        }

        return new TripNotificationResponse(
                notification.getId(),
                trip.getId(),
                trip.getTitle(),
                trip.getDestination(),
                trip.getStartDate(),
                trip.getEndDate(),
                ownerName,
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt(),
                invitationId,
                proposedRole,
                invitationStatus,
                canRespond
        );
    }

    private User getUser(String email) {
        String normalized = email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
        return userRepository.findByEmailIgnoreCase(normalized)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
