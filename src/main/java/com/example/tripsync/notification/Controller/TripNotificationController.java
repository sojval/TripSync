package com.example.tripsync.notification.Controller;

import com.example.tripsync.notification.Service.TripNotificationService;
import com.example.tripsync.notification.dto.TripNotificationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/notification")
public class TripNotificationController {
    private final TripNotificationService tripNotificationService;
    @GetMapping
    public List<TripNotificationResponse> getMyNotification(Authentication authentication){
        return tripNotificationService.getMyNotification(getEmail(authentication));
    }

    private String getEmail(Authentication authentication) {
        if(authentication == null || !authentication.isAuthenticated()){
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"authentication is required");
        }
        return authentication.getName();
    }

    @PatchMapping("/{notificationId}/read")
    public TripNotificationResponse markAsRead(@PathVariable Long notificationId,Authentication authentication){
        return tripNotificationService.markAsRead(notificationId,getEmail(authentication));
    }


}
