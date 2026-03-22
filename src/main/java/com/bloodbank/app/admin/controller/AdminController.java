package com.bloodbank.app.admin.controller;

import com.bloodbank.app.admin.dto.DashboardStatsDto;
import com.bloodbank.app.admin.dto.HospitalVerifyRequest;
import com.bloodbank.app.admin.service.AdminService;
import com.bloodbank.app.common.ApiResponse;
import com.bloodbank.app.donor.dto.DonorProfileDto;
import com.bloodbank.app.hospital.dto.HospitalDto;
import com.bloodbank.app.request.dto.BloodRequestDto;
import com.bloodbank.app.user.model.User;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboardStats() {
        DashboardStatsDto stats = adminService.getDashboardStats();
        return ResponseEntity.ok(ApiResponse.success("Dashboard stats fetched", stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        List<User> users = adminService.getAllUsers();
        return ResponseEntity.ok(ApiResponse.success("Users fetched", users));
    }

    @GetMapping("/donors")
    public ResponseEntity<ApiResponse<List<DonorProfileDto>>> getAllDonors() {
        List<DonorProfileDto> donors = adminService.getAllDonors();
        return ResponseEntity.ok(ApiResponse.success("Donors fetched", donors));
    }

    @GetMapping("/hospitals")
    public ResponseEntity<ApiResponse<List<HospitalDto>>> getAllHospitals() {
        List<HospitalDto> hospitals = adminService.getAllHospitals();
        return ResponseEntity.ok(ApiResponse.success("Hospitals fetched", hospitals));
    }

    @GetMapping("/hospitals/pending")
    public ResponseEntity<ApiResponse<List<HospitalDto>>> getPendingHospitals() {
        List<HospitalDto> hospitals = adminService.getPendingHospitals();
        return ResponseEntity.ok(ApiResponse.success("Pending hospitals fetched", hospitals));
    }

    @PatchMapping("/hospital/{id}/verify")
    public ResponseEntity<ApiResponse<HospitalDto>> verifyHospital(
            @PathVariable String id) {
        HospitalDto dto = adminService.verifyHospital(id);
        return ResponseEntity.ok(ApiResponse.success("Hospital verified successfully", dto));
    }

    @PatchMapping("/hospital/{id}/reject")
    public ResponseEntity<ApiResponse<HospitalDto>> rejectHospital(
            @PathVariable String id,
            @RequestBody HospitalVerifyRequest request) {
        HospitalDto dto = adminService.rejectHospital(id, request.getReason());
        return ResponseEntity.ok(ApiResponse.success("Hospital rejected", dto));
    }

    @GetMapping("/requests")
    public ResponseEntity<ApiResponse<List<BloodRequestDto>>> getAllRequests() {
        List<BloodRequestDto> requests = adminService.getAllRequests();
        return ResponseEntity.ok(ApiResponse.success("All requests fetched", requests));
    }

    @DeleteMapping("/user/{id}")
    public ResponseEntity<ApiResponse<String>> deleteUser(@PathVariable String id) {
        String message = adminService.deleteUser(id);
        return ResponseEntity.ok(ApiResponse.success(message));
    }
}
//```
//
//---
//
//## ✅ Setup Super Admin
//
//### Register Super Admin
//```
//POST http://localhost:8082/api/auth/register
//Content-Type: application/json
//
//{
//  "name": "Super Admin",
//  "email": "admin@bloodbank.com",
//  "password": "admin123",
//  "phone": "9999999999",
//  "role": "SUPER_ADMIN"
//}
//```
//
//### Login as Super Admin
//```
//POST http://localhost:8082/api/auth/login
//Content-Type: application/json
//
//{
//  "email": "admin@bloodbank.com",
//  "password": "admin123"
//}
//```
//
//---
//
//## ✅ Postman Tests
//
//### 1. Get Dashboard Stats
//```
//GET http://localhost:8082/api/admin/stats
//Authorization: Bearer <SUPER_ADMIN token>