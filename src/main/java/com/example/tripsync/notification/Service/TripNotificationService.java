package com.example.tripsync.notification.Service;

import com.example.tripsync.notification.Entity.TripNotification;
import com.example.tripsync.notification.Entity.TripNotificationType;
import com.example.tripsync.notification.Repository.TripNotificationRepository;
import com.example.tripsync.notification.dto.TripNotificationResponse;
import com.example.tripsync.trip.entity.Trip;
import com.example.tripsync.user.entity.User;
import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TripNotificationService {
    private final TripNotificationRepository tripNotificationRepository;
    private final UserRepository userRepository;

    public void createNotification(
            User recipient,
            Trip trip,
            TripNotificationType type,
            String title,
            String message){
        TripNotification tripNotification = new TripNotification();
        tripNotification.setRecipient(recipient);
        tripNotification.setTitle(title);
        tripNotification.setTrip(trip);
        tripNotification.setMessage(message);
        tripNotification.setType(type);
        tripNotification.setRead(false);
        tripNotificationRepository.save(tripNotification);
    }
    @Transactional(readOnly = true)
    public List<TripNotificationResponse> getMyNotification(String email){
        User user = getUser(email);
        return tripNotificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }
    public TripNotificationResponse markAsRead(Long notificationId,String email){
        User user = getUser(email);
        TripNotification notification = tripNotificationRepository.findByIdAndRecipientId(notificationId,user.getId())
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Notification not found"));

        notification.setRead(true);
        return toResponse(tripNotificationRepository.save(notification));
    }

    private TripNotificationResponse toResponse(TripNotification notification) {
        return new TripNotificationResponse(
                notification.getId(),
                notification.getTrip().getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"User not found"));
    }


}
