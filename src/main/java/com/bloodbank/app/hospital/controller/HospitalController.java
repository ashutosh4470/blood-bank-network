package com.bloodbank.app.hospital.controller;

import com.bloodbank.app.common.ApiResponse;
import com.bloodbank.app.hospital.dto.HospitalDto;
import com.bloodbank.app.hospital.dto.InventoryUpdateRequest;
import com.bloodbank.app.hospital.dto.RegisterHospitalRequest;
import com.bloodbank.app.hospital.service.HospitalService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/hospital")
public class HospitalController {

    private final HospitalService hospitalService;

    public HospitalController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @PostMapping("/register")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<HospitalDto>> registerHospital(
            @Valid @RequestBody RegisterHospitalRequest request) {
        HospitalDto dto = hospitalService.registerHospital(request);
        return ResponseEntity.ok(ApiResponse.success("Hospital registered successfully", dto));
    }

    @GetMapping("/profile")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<HospitalDto>> getMyHospital() {
        HospitalDto dto = hospitalService.getMyHospital();
        return ResponseEntity.ok(ApiResponse.success("Hospital profile fetched", dto));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<HospitalDto>> updateHospital(
            @Valid @RequestBody RegisterHospitalRequest request) {
        HospitalDto dto = hospitalService.updateHospital(request);
        return ResponseEntity.ok(ApiResponse.success("Hospital updated successfully", dto));
    }

    @GetMapping("/inventory")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> getInventory() {
        Map<String, Integer> inventory = hospitalService.getInventory();
        return ResponseEntity.ok(ApiResponse.success("Inventory fetched", inventory));
    }

    @PutMapping("/inventory")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> updateInventory(
            @Valid @RequestBody InventoryUpdateRequest request) {
        Map<String, Integer> inventory = hospitalService.updateInventory(request);
        return ResponseEntity.ok(ApiResponse.success("Inventory updated", inventory));
    }

    // Public endpoint — no auth needed
    @GetMapping("/public/all")
    public ResponseEntity<ApiResponse<List<HospitalDto>>> getAllVerifiedHospitals() {
        List<HospitalDto> hospitals = hospitalService.getAllVerifiedHospitals();
        return ResponseEntity.ok(ApiResponse.success("Hospitals fetched", hospitals));
    }
}