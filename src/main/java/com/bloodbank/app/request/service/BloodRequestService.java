package com.bloodbank.app.request.service;

import com.bloodbank.app.donor.model.DonorProfile;
import com.bloodbank.app.donor.repository.DonorRepository;
import com.bloodbank.app.enums.RequestStatus;
import com.bloodbank.app.exception.BadRequestException;
import com.bloodbank.app.exception.ResourceNotFoundException;
import com.bloodbank.app.hospital.model.Hospital;
import com.bloodbank.app.hospital.repository.HospitalRepository;
import com.bloodbank.app.location.service.LocationService;
import com.bloodbank.app.notification.service.EmailService;
import com.bloodbank.app.notification.service.NotificationService;
import com.bloodbank.app.request.dto.BloodRequestDto;
import com.bloodbank.app.request.dto.CreateBloodRequestDto;
import com.bloodbank.app.request.model.BloodRequest;
import com.bloodbank.app.request.model.DonorMatch;
import com.bloodbank.app.request.repository.BloodRequestRepository;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BloodRequestService {

    private final BloodRequestRepository bloodRequestRepository;
    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;
    private final LocationService locationService;
    private final NotificationService notificationService;
    private final EmailService emailService;
    private final DonorRepository donorRepository;  // ← Added

    public BloodRequestService(BloodRequestRepository bloodRequestRepository,
                                HospitalRepository hospitalRepository,
                                UserRepository userRepository,
                                LocationService locationService,
                                NotificationService notificationService,
                                EmailService emailService,
                                DonorRepository donorRepository) {  // ← Added
        this.bloodRequestRepository = bloodRequestRepository;
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
        this.locationService = locationService;
        this.notificationService = notificationService;
        this.emailService = emailService;
        this.donorRepository = donorRepository;  // ← Added
    }

    // Get logged in user
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public List<BloodRequestDto> getMatchedRequestsForDonor() {
        User user = getCurrentUser();

        DonorProfile donorProfile = donorRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donor profile not found"));

        List<BloodRequest> allRequests = bloodRequestRepository.findAll();

        return allRequests.stream()
                .filter(request ->
                    request.getStatus() != RequestStatus.FULFILLED &&
                    request.getStatus() != RequestStatus.EXPIRED &&
                    request.getMatchedDonors() != null &&
                    request.getMatchedDonors().stream()
                        .anyMatch(match ->
                            match.getDonorId().equals(donorProfile.getId())
                        )
                )
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }
    // Create blood request + auto match donors
    public BloodRequestDto createRequest(CreateBloodRequestDto dto) {
        User user = getCurrentUser();

        Hospital hospital = hospitalRepository.findById(dto.getHospitalId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        BloodRequest request = new BloodRequest();
        request.setRecipientId(user.getId());
        request.setRecipientName(user.getName());
        request.setHospitalId(hospital.getId());
        request.setHospitalName(hospital.getHospitalName());
        request.setBloodGroup(dto.getBloodGroup());
        request.setUnitsNeeded(dto.getUnitsNeeded());
        request.setUrgency(dto.getUrgency());
        request.setStatus(RequestStatus.PENDING);
        request.setLatitude(dto.getLatitude());
        request.setLongitude(dto.getLongitude());
        request.setCreatedAt(LocalDateTime.now());

        // Find nearby matching donors
        List<DonorProfile> nearbyDonors = locationService.findNearbyDonorsWithFallback(
                dto.getLatitude(), dto.getLongitude(), dto.getBloodGroup(), 3);

        // Map donors to DonorMatch list
        List<DonorMatch> matchedDonors = new ArrayList<>();
        for (DonorProfile donor : nearbyDonors) {
            DonorMatch match = new DonorMatch(
                    donor.getId(), donor.getName(), "NOTIFIED", LocalDateTime.now());
            matchedDonors.add(match);
        }

        request.setMatchedDonors(matchedDonors);

        if (!matchedDonors.isEmpty()) {
            request.setStatus(RequestStatus.MATCHED);
        }

        bloodRequestRepository.save(request);

        // Notify each matched donor
        for (DonorMatch match : matchedDonors) {

            // ← Get donor profile first then get user by userId
            DonorProfile donorProfile = donorRepository.findById(match.getDonorId())
                    .orElse(null);

            if (donorProfile != null) {
                User donorUser = userRepository.findById(donorProfile.getUserId())
                        .orElse(null);

                if (donorUser != null) {
                    notificationService.createNotification(
                        donorUser.getId(),
                        "🩸 Urgent: " + dto.getBloodGroup() + " blood needed at "
                            + hospital.getHospitalName() + " — Urgency: " + dto.getUrgency(),
                        "REQUEST_MATCH"
                    );

                    emailService.sendBloodRequestAlert(
                        donorUser.getEmail(),
                        donorUser.getName(),
                        dto.getBloodGroup(),
                        hospital.getHospitalName(),
                        dto.getUrgency().name()
                    );
                }
            }
        }

        // Notify recipient
        notificationService.createNotification(
            user.getId(),
            "Your blood request for " + dto.getBloodGroup()
                + " has been created. " + matchedDonors.size() + " donor(s) notified.",
            "REQUEST_CREATED"
        );

        return mapToDto(request);
    }

    // Get my requests
    public List<BloodRequestDto> getMyRequests() {
        User user = getCurrentUser();
        return bloodRequestRepository.findByRecipientId(user.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // Get request by ID
    public BloodRequestDto getRequestById(String id) {
        BloodRequest request = bloodRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));
        return mapToDto(request);
    }

    // Donor accepts request
    public BloodRequestDto acceptRequest(String requestId) {
        User user = getCurrentUser();

        BloodRequest request = bloodRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        if (request.getStatus() == RequestStatus.FULFILLED) {
            throw new BadRequestException("Request already fulfilled");
        }

        if (request.getStatus() == RequestStatus.EXPIRED) {
            throw new BadRequestException("Request has expired");
        }

        // ← Get donor profile by userId
        DonorProfile donorProfile = donorRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donor profile not found"));

        // Find donor in matched list using donorProfile.getId()
        boolean found = false;
        for (DonorMatch match : request.getMatchedDonors()) {
            if (match.getDonorId().equals(donorProfile.getId())) {
                match.setStatus("ACCEPTED");
                match.setRespondedAt(LocalDateTime.now());
                found = true;
                break;
            }
        }

        if (!found) {
            throw new BadRequestException("You are not matched to this request");
        }

        bloodRequestRepository.save(request);
        return mapToDto(request);
    }

    // Hospital marks request as fulfilled
    public BloodRequestDto fulfillRequest(String requestId) {
        BloodRequest request = bloodRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found"));

        request.setStatus(RequestStatus.FULFILLED);
        request.setFulfilledAt(LocalDateTime.now());
        bloodRequestRepository.save(request);

        User recipient = userRepository.findById(request.getRecipientId())
                .orElse(null);

        if (recipient != null) {
            notificationService.createNotification(
                request.getRecipientId(),
                "✅ Your blood request for " + request.getBloodGroup()
                    + " at " + request.getHospitalName() + " has been fulfilled!",
                "FULFILLED"
            );

            emailService.sendFulfilledAlert(
                recipient.getEmail(),
                recipient.getName(),
                request.getBloodGroup()
            );
        }

        return mapToDto(request);
    }

    // Get all active requests
    public List<BloodRequestDto> getActiveRequests() {
        return bloodRequestRepository.findByStatus(RequestStatus.PENDING)
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // Get requests by hospital
    public List<BloodRequestDto> getHospitalRequests() {
        User user = getCurrentUser();
        Hospital hospital = hospitalRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        return bloodRequestRepository.findByHospitalId(hospital.getId())
                .stream().map(this::mapToDto).collect(Collectors.toList());
    }

    // Map model to DTO
    private BloodRequestDto mapToDto(BloodRequest request) {
        BloodRequestDto dto = new BloodRequestDto();
        dto.setId(request.getId());
        dto.setRecipientId(request.getRecipientId());
        dto.setRecipientName(request.getRecipientName());
        dto.setHospitalId(request.getHospitalId());
        dto.setHospitalName(request.getHospitalName());
        dto.setBloodGroup(request.getBloodGroup());
        dto.setUnitsNeeded(request.getUnitsNeeded());
        dto.setUrgency(request.getUrgency());
        dto.setStatus(request.getStatus());
        dto.setMatchedDonors(request.getMatchedDonors());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setFulfilledAt(request.getFulfilledAt());
        return dto;
    }
}