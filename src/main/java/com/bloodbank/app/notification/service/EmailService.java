package com.bloodbank.app.notification.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    // Generic send email
    public void sendEmail(String toEmail, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception e) {
            // Log error but don't crash the app
            System.err.println("Failed to send email to " + toEmail + ": " + e.getMessage());
        }
    }

    // Blood request alert to donor
    public void sendBloodRequestAlert(String toEmail, String donorName,
                                       String bloodGroup, String hospitalName,
                                       String urgency) {
        String subject = "🩸 Urgent Blood Request — " + bloodGroup + " needed";
        String body = "Dear " + donorName + ",\n\n"
                + "A patient urgently needs " + bloodGroup + " blood at "
                + hospitalName + ".\n\n"
                + "Urgency Level: " + urgency + "\n\n"
                + "Please login to the Blood Bank app to accept this request.\n\n"
                + "Your donation can save a life!\n\n"
                + "Thank you,\nBlood Bank Network Team";

        sendEmail(toEmail, subject, body);
    }

    // Request fulfilled alert to recipient
    public void sendFulfilledAlert(String toEmail, String recipientName,
                                    String bloodGroup) {
        String subject = "✅ Blood Request Fulfilled — " + bloodGroup;
        String body = "Dear " + recipientName + ",\n\n"
                + "Great news! Your blood request for " + bloodGroup
                + " has been fulfilled.\n\n"
                + "Please contact the hospital for further details.\n\n"
                + "Thank you,\nBlood Bank Network Team";

        sendEmail(toEmail, subject, body);
    }

    // Low stock alert to hospital
    public void sendLowStockAlert(String toEmail, String hospitalName,
                                   String bloodGroup, int units) {
        String subject = "⚠️ Low Blood Stock Alert — " + bloodGroup;
        String body = "Dear " + hospitalName + ",\n\n"
                + "Your stock of " + bloodGroup + " blood is critically low.\n"
                + "Current units available: " + units + "\n\n"
                + "Please arrange for donors immediately.\n\n"
                + "Thank you,\nBlood Bank Network Team";

        sendEmail(toEmail, subject, body);
    }

    // Welcome email after registration
    public void sendWelcomeEmail(String toEmail, String name, String role) {
        String subject = "Welcome to Blood Bank Network!";
        String body = "Dear " + name + ",\n\n"
                + "Welcome to Blood Bank Network!\n\n"
                + "Your account has been created successfully as a " + role + ".\n\n"
                + "Together we can save lives!\n\n"
                + "Thank you,\nBlood Bank Network Team";

        sendEmail(toEmail, subject, body);
    }
}