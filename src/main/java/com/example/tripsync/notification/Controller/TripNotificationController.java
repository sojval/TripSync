package com.example.tripsync.notification.Controller;

import com.example.tripsync.invitation.Dtos.InvitationResponse;
import com.example.tripsync.invitation.Services.TripInvitationService;
import com.example.tripsync.notification.Service.TripNotificationService;
import com.example.tripsync.notification.dto.TripNotificationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/notification")
public class TripNotificationController {
    private final TripNotificationService tripNotificationService;
    private final TripInvitationService tripInvitationService;

    @GetMapping
    public List<TripNotificationResponse> getMyNotification(Authentication authentication) {
        return tripNotificationService.getMyNotification(getEmail(authentication));
    }

    @PatchMapping("/{notificationId}/read")
    public TripNotificationResponse markAsRead(
            @PathVariable Long notificationId,
            Authentication authentication
    ) {
        return tripNotificationService.markAsRead(notificationId, getEmail(authentication));
    }

    @PostMapping("/{notificationId}/accept")
    public InvitationResponse acceptInvitation(
            @PathVariable Long notificationId,
            Authentication authentication
    ) {
        String email = getEmail(authentication);
        Long invitationId = tripNotificationService.requireActionableInvitationId(notificationId, email);
        return tripInvitationService.acceptInvitationById(invitationId, email);
    }

    @PostMapping("/{notificationId}/reject")
    public InvitationResponse rejectInvitation(
            @PathVariable Long notificationId,
            Authentication authentication
    ) {
        String email = getEmail(authentication);
        Long invitationId = tripNotificationService.requireActionableInvitationId(notificationId, email);
        return tripInvitationService.rejectInvitationById(invitationId, email);
    }

    private String getEmail(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "authentication is required");
        }
        return authentication.getName();
    }
}
