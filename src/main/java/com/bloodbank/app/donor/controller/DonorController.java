package com.bloodbank.app.donor.controller;

import com.bloodbank.app.common.ApiResponse;
import com.bloodbank.app.donor.dto.CreateDonorProfileRequest;
import com.bloodbank.app.donor.dto.DonorProfileDto;
import com.bloodbank.app.donor.dto.UpdateAvailabilityRequest;
import com.bloodbank.app.donor.service.DonorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/donor")
public class DonorController {

    private final DonorService donorService;

    public DonorController(DonorService donorService) {
        this.donorService = donorService;
    }

    @PostMapping("/profile")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<DonorProfileDto>> createProfile(
            @Valid @RequestBody CreateDonorProfileRequest request) {
        DonorProfileDto dto = donorService.createProfile(request);
        return ResponseEntity.ok(ApiResponse.success("Profile created successfully", dto));
    }

    @GetMapping("/profile")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<DonorProfileDto>> getMyProfile() {
        DonorProfileDto dto = donorService.getMyProfile();
        return ResponseEntity.ok(ApiResponse.success("Profile fetched", dto));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<DonorProfileDto>> updateProfile(
            @Valid @RequestBody CreateDonorProfileRequest request) {
        DonorProfileDto dto = donorService.updateProfile(request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated", dto));
    }

    @PatchMapping("/availability")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<String>> updateAvailability(
            @RequestBody UpdateAvailabilityRequest request) {
        String message = donorService.updateAvailability(request);
        return ResponseEntity.ok(ApiResponse.success(message));
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<DonorProfileDto>> getDonationHistory() {
        DonorProfileDto dto = donorService.getDonationHistory();
        return ResponseEntity.ok(ApiResponse.success("Donation history fetched", dto));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<List<DonorProfileDto>>> getAllDonors() {
        List<DonorProfileDto> donors = donorService.getAllDonors();
        return ResponseEntity.ok(ApiResponse.success("All donors fetched", donors));
    }
}