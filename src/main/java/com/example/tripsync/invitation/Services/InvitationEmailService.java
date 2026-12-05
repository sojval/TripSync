package com.example.tripsync.invitation.Services;

import com.example.tripsync.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.SimpleMailMessage;
@Service
@RequiredArgsConstructor
public class InvitationEmailService {
    private final JavaMailSender javaMailSender;
    @Value("${spring.mail.username}")
    private String mailUsername;
    @Value("${app.invitation.base-url}")
    private String baseURL;
    public void sendInvitation(String invitationEmail,String tripTitle,String rawToken){
        String invitationUrl = baseURL+"/invitations/accept?token="+rawToken;
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(invitationEmail);
        message.setSubject("TripSync trip Invitation");
        message.setText(
                "Hello,\n\n" +
                        "You have been invited to join the trip \"" + tripTitle + "\" on TripSync!\n\n" +
                        "To review the invitation and accept or decline it, please click the link below:\n\n" +
                        invitationUrl + "\n\n" +
                        "Please note that this invitation will expire in 48 hours. " +
                        "Make sure to respond before the expiration time."+"\n\n" +
                "If you were not expecting this invitation, you can safely ignore this email.\n\n" +
                        "Happy Traveling!\n" +
                        "Team TripSync"
        );
        javaMailSender.send(message);
    }

}
