package com.bloodbank.app.appointment.service;

import com.bloodbank.app.appointment.dto.AppointmentDto;
import com.bloodbank.app.appointment.dto.CreateAppointmentRequest;
import com.bloodbank.app.appointment.model.Appointment;
import com.bloodbank.app.appointment.repository.AppointmentRepository;
import com.bloodbank.app.donor.model.DonationRecord;
import com.bloodbank.app.donor.model.DonorProfile;
import com.bloodbank.app.donor.repository.DonorRepository;
import com.bloodbank.app.enums.AppointmentStatus;
import com.bloodbank.app.exception.BadRequestException;
import com.bloodbank.app.exception.ResourceNotFoundException;
import com.bloodbank.app.hospital.model.Hospital;
import com.bloodbank.app.hospital.repository.HospitalRepository;
import com.bloodbank.app.notification.service.NotificationService;
import com.bloodbank.app.request.model.BloodRequest;
import com.bloodbank.app.request.repository.BloodRequestRepository;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final HospitalRepository hospitalRepository;
    private final DonorRepository donorRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public AppointmentService(AppointmentRepository appointmentRepository,
                               BloodRequestRepository bloodRequestRepository,
                               HospitalRepository hospitalRepository,
                               DonorRepository donorRepository,
                               UserRepository userRepository,
                               NotificationService notificationService) {
        this.appointmentRepository = appointmentRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.hospitalRepository = hospitalRepository;
        this.donorRepository = donorRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Get logged in user
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // Create appointment — by donor after accepting request
    public AppointmentDto createAppointment(CreateAppointmentRequest request) {
        User user = getCurrentUser();

        // Get donor profile
        DonorProfile donorProfile = donorRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donor profile not found"));

        // Get blood request
        BloodRequest bloodRequest = bloodRequestRepository.findById(request.getRequestId())
                .orElseThrow(() -> new ResourceNotFoundException("Blood request not found"));

        // Get hospital
        Hospital hospital = hospitalRepository.findById(request.getHospitalId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        // Check if appointment already exists for this request and donor
        List<Appointment> existing = appointmentRepository.findByRequestId(request.getRequestId());
        for (Appointment a : existing) {
            if (a.getDonorUserId().equals(user.getId())) {
                throw new BadRequestException("Appointment already exists for this request");
            }
        }

        Appointment appointment = new Appointment();
        appointment.setDonorId(donorProfile.getId());
        appointment.setDonorUserId(user.getId());
        appointment.setDonorName(user.getName());
        appointment.setHospitalId(hospital.getId());
        appointment.setHospitalName(hospital.getHospitalName());
        appointment.setRequestId(bloodRequest.getId());
        appointment.setBloodGroup(bloodRequest.getBloodGroup());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setScheduledAt(request.getScheduledAt());
        appointment.setCreatedAt(LocalDateTime.now());

        appointmentRepository.save(appointment);

        // Notify hospital admin
        notificationService.createNotification(
            hospital.getUserId(),
            "📅 New donation appointment scheduled by " + user.getName()
                + " for " + bloodRequest.getBloodGroup() + " on "
                + request.getScheduledAt().toLocalDate(),
            "APPOINTMENT_SCHEDULED"
        );

        return mapToDto(appointment);
    }

    // Get my appointments — for donor
    public List<AppointmentDto> getMyAppointments() {
        User user = getCurrentUser();
        return appointmentRepository.findByDonorUserId(user.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // Get hospital appointments — for hospital admin
    public List<AppointmentDto> getHospitalAppointments() {
        User user = getCurrentUser();
        Hospital hospital = hospitalRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        return appointmentRepository.findByHospitalId(hospital.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // Mark appointment as completed — by hospital admin
    public AppointmentDto completeAppointment(String appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BadRequestException("Appointment is cancelled");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Appointment already completed");
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setCompletedAt(LocalDateTime.now());
        appointmentRepository.save(appointment);

        // Update donor profile — add to donation history + increment count
        DonorProfile donorProfile = donorRepository.findById(appointment.getDonorId())
                .orElse(null);

        if (donorProfile != null) {

            // Add donation record
            DonationRecord record = new DonationRecord(
                appointment.getHospitalId(),
                appointment.getHospitalName(),
                appointment.getBloodGroup(),
                1,
                LocalDateTime.now()
            );
            donorProfile.getDonationHistory().add(record);

            // Increment total donations
            int total = donorProfile.getTotalDonations() + 1;
            donorProfile.setTotalDonations(total);

            // Update last donated date
            donorProfile.setLastDonatedAt(LocalDateTime.now());

            // Auto lock availability — cooldown starts
            donorProfile.setAvailable(false);

            // Award badges based on total donations
            awardBadge(donorProfile, total);

            donorRepository.save(donorProfile);

            // Notify donor
            notificationService.createNotification(
                appointment.getDonorUserId(),
                "🎉 Your donation at " + appointment.getHospitalName()
                    + " has been recorded! Total donations: " + total,
                "DONATION_COMPLETED"
            );
        }

        return mapToDto(appointment);
    }

    // Cancel appointment — by donor
    public AppointmentDto cancelAppointment(String appointmentId) {
        User user = getCurrentUser();

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (!appointment.getDonorUserId().equals(user.getId())) {
            throw new BadRequestException("You can only cancel your own appointments");
        }

        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Cannot cancel a completed appointment");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointmentRepository.save(appointment);

        // Notify hospital
        notificationService.createNotification(
            appointment.getHospitalId(),
            "❌ Appointment cancelled by donor " + user.getName()
                + " for " + appointment.getBloodGroup(),
            "APPOINTMENT_CANCELLED"
        );

        return mapToDto(appointment);
    }

    // Award badge based on donation count
    private void awardBadge(DonorProfile donor, int totalDonations) {
        List<String> badges = donor.getBadges();

        if (totalDonations == 1 && !badges.contains("FIRST_DONATION")) {
            badges.add("FIRST_DONATION");
            notificationService.createNotification(
                donor.getUserId(),
                "🏅 Congratulations! You earned the FIRST_DONATION badge!",
                "BADGE"
            );
        } else if (totalDonations == 5 && !badges.contains("REGULAR")) {
            badges.add("REGULAR");
            notificationService.createNotification(
                donor.getUserId(),
                "🏅 Congratulations! You earned the REGULAR DONOR badge!",
                "BADGE"
            );
        } else if (totalDonations == 10 && !badges.contains("LIFE_SAVER")) {
            badges.add("LIFE_SAVER");
            notificationService.createNotification(
                donor.getUserId(),
                "🏅 Congratulations! You earned the LIFE SAVER badge!",
                "BADGE"
            );
        } else if (totalDonations == 20 && !badges.contains("HERO")) {
            badges.add("HERO");
            notificationService.createNotification(
                donor.getUserId(),
                "🏅 Congratulations! You earned the HERO badge!",
                "BADGE"
            );
        }

        donor.setBadges(badges);
    }

    // Map model to DTO
    private AppointmentDto mapToDto(Appointment appointment) {
        AppointmentDto dto = new AppointmentDto();
        dto.setId(appointment.getId());
        dto.setDonorId(appointment.getDonorId());
        dto.setDonorUserId(appointment.getDonorUserId());
        dto.setDonorName(appointment.getDonorName());
        dto.setHospitalId(appointment.getHospitalId());
        dto.setHospitalName(appointment.getHospitalName());
        dto.setRequestId(appointment.getRequestId());
        dto.setBloodGroup(appointment.getBloodGroup());
        dto.setStatus(appointment.getStatus());
        dto.setScheduledAt(appointment.getScheduledAt());
        dto.setCompletedAt(appointment.getCompletedAt());
        dto.setCreatedAt(appointment.getCreatedAt());
        return dto;
    }
}