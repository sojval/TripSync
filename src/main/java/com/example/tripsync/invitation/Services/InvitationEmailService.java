package com.example.tripsync.invitation.Services;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvitationEmailService {
    private final JavaMailSender javaMailSender;

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${app.invitation.base-url}")
    private String baseURL;

    public String buildInviteUrl(Long tripId, String rawToken) {
        return baseURL + "/invitations/accept?tripId=" + tripId + "&token=" + rawToken;
    }

    public boolean isConfigured() {
        return StringUtils.hasText(mailUsername);
    }

    /**
     * @return true when the email was accepted by the mail server
     */
    public boolean sendInvitation(String invitationEmail, String tripTitle, Long tripId, String rawToken) {
        if (!isConfigured()) {
            log.warn("Mail username is not configured; skipping invitation email");
            return false;
        }

        String invitationUrl = buildInviteUrl(tripId, rawToken);
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername);
        message.setTo(invitationEmail);
        message.setSubject("TripSync trip invitation");
        message.setText(
                "Hello,\n\n"
                        + "You have been invited to join the trip \"" + tripTitle + "\" on TripSync.\n\n"
                        + "Review the invitation and accept or decline it here:\n\n"
                        + invitationUrl + "\n\n"
                        + "This invitation expires in 48 hours.\n\n"
                        + "If you were not expecting this invitation, you can ignore this email.\n\n"
                        + "Happy traveling!\n"
                        + "Team TripSync"
        );

        try {
            javaMailSender.send(message);
            log.info("Invitation email sent to {} for trip {}", invitationEmail, tripId);
            return true;
        } catch (MailException exception) {
            log.error("Failed to send invitation email to {}: {}", invitationEmail, exception.getMessage());
            return false;
        }
    }

    public void requireSentOrThrow(boolean sent) {
        if (!sent) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Could not send invitation email. Gmail rejected the SMTP password. "
                            + "Create a new App Password at https://myaccount.google.com/apppasswords "
                            + "and set spring.mail.password (or MAIL_PASSWORD)."
            );
        }
    }
}
