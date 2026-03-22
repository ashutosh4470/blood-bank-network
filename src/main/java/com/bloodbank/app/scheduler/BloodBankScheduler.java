package com.bloodbank.app.scheduler;

import com.bloodbank.app.donor.model.DonorProfile;
import com.bloodbank.app.donor.repository.DonorRepository;
import com.bloodbank.app.enums.RequestStatus;
import com.bloodbank.app.hospital.model.Hospital;
import com.bloodbank.app.hospital.repository.HospitalRepository;
import com.bloodbank.app.notification.service.EmailService;
import com.bloodbank.app.notification.service.NotificationService;
import com.bloodbank.app.request.model.BloodRequest;
import com.bloodbank.app.request.repository.BloodRequestRepository;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Component
public class BloodBankScheduler {

    private final BloodRequestRepository bloodRequestRepository;
    private final DonorRepository donorRepository;
    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public BloodBankScheduler(BloodRequestRepository bloodRequestRepository,
                               DonorRepository donorRepository,
                               HospitalRepository hospitalRepository,
                               UserRepository userRepository,
                               NotificationService notificationService,
                               EmailService emailService) {
        this.bloodRequestRepository = bloodRequestRepository;
        this.donorRepository = donorRepository;
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    // ─────────────────────────────────────────
    // JOB 1 — Mark expired requests every hour
    // ─────────────────────────────────────────
    @Scheduled(cron = "0 0 * * * *")  // every hour
    public void checkExpiredRequests() {
        System.out.println("⏰ Scheduler: Checking expired requests...");

        // Find all PENDING requests older than 24 hours
        LocalDateTime expiredBefore = LocalDateTime.now().minusHours(24);

        List<BloodRequest> expiredRequests = bloodRequestRepository
                .findByStatusAndCreatedAtBefore(RequestStatus.PENDING, expiredBefore);

        for (BloodRequest request : expiredRequests) {
            request.setStatus(RequestStatus.EXPIRED);
            bloodRequestRepository.save(request);

            // Notify recipient
            notificationService.createNotification(
                request.getRecipientId(),
                "⚠️ Your blood request for " + request.getBloodGroup()
                    + " at " + request.getHospitalName() + " has expired.",
                "REQUEST_EXPIRED"
            );

            System.out.println("✅ Marked request as EXPIRED: " + request.getId());
        }

        // Also expire MATCHED requests older than 24 hours
        List<BloodRequest> expiredMatchedRequests = bloodRequestRepository
                .findByStatusAndCreatedAtBefore(RequestStatus.MATCHED, expiredBefore);

        for (BloodRequest request : expiredMatchedRequests) {
            request.setStatus(RequestStatus.EXPIRED);
            bloodRequestRepository.save(request);

            notificationService.createNotification(
                request.getRecipientId(),
                "⚠️ Your blood request for " + request.getBloodGroup()
                    + " has expired without being fulfilled.",
                "REQUEST_EXPIRED"
            );

            System.out.println("✅ Marked matched request as EXPIRED: " + request.getId());
        }

        System.out.println("⏰ Expired requests check complete.");
    }

    // ─────────────────────────────────────────
    // JOB 2 — Unlock donors after 56 days cooldown
    // ─────────────────────────────────────────
    @Scheduled(cron = "0 0 0 * * *")  // every midnight
    public void checkDonorCooldowns() {
        System.out.println("⏰ Scheduler: Checking donor cooldowns...");

        List<DonorProfile> allDonors = donorRepository.findAll();

        for (DonorProfile donor : allDonors) {

            // Only check donors who are unavailable and have donated before
            if (!donor.isAvailable() && donor.getLastDonatedAt() != null) {

                LocalDateTime cooldownEnd = donor.getLastDonatedAt().plusDays(56);

                if (LocalDateTime.now().isAfter(cooldownEnd)) {
                    donor.setAvailable(true);
                    donorRepository.save(donor);

                    // Notify donor
                    notificationService.createNotification(
                        donor.getUserId(),
                        "🩸 Your donation cooldown is over! "
                            + "You are now eligible to donate again.",
                        "COOLDOWN_OVER"
                    );

                    // Send email
                    User donorUser = userRepository.findById(donor.getUserId())
                            .orElse(null);
                    if (donorUser != null) {
                        emailService.sendEmail(
                            donorUser.getEmail(),
                            "You can donate blood again! 🩸",
                            "Dear " + donorUser.getName() + ",\n\n"
                                + "Your 56-day donation cooldown is over.\n"
                                + "You are now eligible to donate blood again.\n\n"
                                + "Login to the Blood Bank app to mark yourself as available.\n\n"
                                + "Thank you,\nBlood Bank Network Team"
                        );
                    }

                    System.out.println("✅ Donor unlocked: " + donor.getName());
                }
            }
        }

        System.out.println("⏰ Donor cooldown check complete.");
    }

    // ─────────────────────────────────────────
    // JOB 3 — Low stock alerts every morning 8AM
    // ─────────────────────────────────────────
    @Scheduled(cron = "0 0 8 * * *")  // every day at 8AM
    public void sendLowStockAlerts() {
        System.out.println("⏰ Scheduler: Checking blood stock levels...");

        int lowStockThreshold = 3; // alert if units < 3

        List<Hospital> hospitals = hospitalRepository.findByIsVerifiedTrue();

        for (Hospital hospital : hospitals) {
            Map<String, Integer> inventory = hospital.getBloodInventory();

            for (Map.Entry<String, Integer> entry : inventory.entrySet()) {
                String bloodGroup = entry.getKey();
                int units = entry.getValue();

                if (units < lowStockThreshold) {

                    // In-app notification to hospital
                    notificationService.createNotification(
                        hospital.getUserId(),
                        "⚠️ Low stock alert: " + bloodGroup
                            + " blood is critically low. Only " + units + " units left.",
                        "LOW_STOCK"
                    );

                    // Send email to hospital
                    User hospitalUser = userRepository.findById(hospital.getUserId())
                            .orElse(null);

                    if (hospitalUser != null) {
                        emailService.sendLowStockAlert(
                            hospitalUser.getEmail(),
                            hospital.getHospitalName(),
                            bloodGroup,
                            units
                        );
                    }

                    System.out.println("⚠️ Low stock alert sent for: "
                        + hospital.getHospitalName() + " - " + bloodGroup);
                }
            }
        }

        System.out.println("⏰ Low stock check complete.");
    }

    // ─────────────────────────────────────────
    // JOB 4 — Daily summary every night 9PM
    // ─────────────────────────────────────────
    @Scheduled(cron = "0 0 21 * * *")  // every day at 9PM
    public void sendDailySummary() {
        System.out.println("⏰ Scheduler: Sending daily summary...");

        long totalPending = bloodRequestRepository
                .findByStatus(RequestStatus.PENDING).size();

        long totalMatched = bloodRequestRepository
                .findByStatus(RequestStatus.MATCHED).size();

        long totalFulfilled = bloodRequestRepository
                .findByStatus(RequestStatus.FULFILLED).size();

        System.out.println("📊 Daily Summary:");
        System.out.println("   Pending requests:   " + totalPending);
        System.out.println("   Matched requests:   " + totalMatched);
        System.out.println("   Fulfilled requests: " + totalFulfilled);

        System.out.println("⏰ Daily summary complete.");
    }
}