package com.bloodbank.app.donor.service;

import com.bloodbank.app.donor.dto.CreateDonorProfileRequest;
import com.bloodbank.app.donor.dto.DonorProfileDto;
import com.bloodbank.app.donor.dto.UpdateAvailabilityRequest;
import com.bloodbank.app.donor.model.DonorProfile;
import com.bloodbank.app.donor.repository.DonorRepository;
import com.bloodbank.app.exception.BadRequestException;
import com.bloodbank.app.exception.ResourceNotFoundException;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DonorService {

    private final DonorRepository donorRepository;
    private final UserRepository userRepository;

    public DonorService(DonorRepository donorRepository,
                        UserRepository userRepository) {
        this.donorRepository = donorRepository;
        this.userRepository = userRepository;
    }

    // Get logged in user
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // Create donor profile
    public DonorProfileDto createProfile(CreateDonorProfileRequest request) {
        User user = getCurrentUser();

        if (donorRepository.existsByUserId(user.getId())) {
            throw new BadRequestException("Donor profile already exists");
        }

        DonorProfile profile = new DonorProfile();
        profile.setUserId(user.getId());
        profile.setName(user.getName());
        profile.setBloodGroup(request.getBloodGroup());
        profile.setAge(request.getAge());
        profile.setCity(request.getCity());
        profile.setPincode(request.getPincode());
        profile.setAvailable(true);
        profile.setTotalDonations(0);
        profile.setCreatedAt(LocalDateTime.now());
        profile.setLocation(
            new GeoJsonPoint(request.getLongitude(), request.getLatitude())
        );

        donorRepository.save(profile);
        return mapToDto(profile);
    }

    // Get my profile
    public DonorProfileDto getMyProfile() {
        User user = getCurrentUser();
        DonorProfile profile = donorRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donor profile not found"));
        return mapToDto(profile);
    }

    // Update profile
    public DonorProfileDto updateProfile(CreateDonorProfileRequest request) {
        User user = getCurrentUser();
        DonorProfile profile = donorRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donor profile not found"));

        profile.setBloodGroup(request.getBloodGroup());
        profile.setAge(request.getAge());
        profile.setCity(request.getCity());
        profile.setPincode(request.getPincode());
        profile.setLocation(
            new GeoJsonPoint(request.getLongitude(), request.getLatitude())
        );

        donorRepository.save(profile);
        return mapToDto(profile);
    }

    // Toggle availability
    public String updateAvailability(UpdateAvailabilityRequest request) {
        User user = getCurrentUser();
        DonorProfile profile = donorRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donor profile not found"));

        // ← Print for debugging
        System.out.println("Setting availability to: " + request.isAvailable());

        profile.setAvailable(request.isAvailable());
        donorRepository.save(profile);

        System.out.println("Saved availability: " + profile.isAvailable());

        return request.isAvailable()
                ? "You are now marked as Available"
                : "You are now marked as Unavailable";
    }

    // Get donation history
    public DonorProfileDto getDonationHistory() {
        return getMyProfile();
    }

    // Get all donors — for Hospital Admin
    public List<DonorProfileDto> getAllDonors() {
        return donorRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // Map model to DTO
    private DonorProfileDto mapToDto(DonorProfile profile) {
        DonorProfileDto dto = new DonorProfileDto();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUserId());
        dto.setName(profile.getName());
        dto.setBloodGroup(profile.getBloodGroup());
        dto.setAge(profile.getAge());
        dto.setCity(profile.getCity());
        dto.setPincode(profile.getPincode());
        dto.setAvailable(profile.isAvailable());
        dto.setLastDonatedAt(profile.getLastDonatedAt());
        dto.setTotalDonations(profile.getTotalDonations());
        dto.setBadges(profile.getBadges());
        dto.setDonationHistory(profile.getDonationHistory());
        dto.setCreatedAt(profile.getCreatedAt());
        return dto;
    }
}