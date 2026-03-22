package com.bloodbank.app.request.controller;

import com.bloodbank.app.common.ApiResponse;
import com.bloodbank.app.request.dto.BloodRequestDto;
import com.bloodbank.app.request.dto.CreateBloodRequestDto;
import com.bloodbank.app.request.service.BloodRequestService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/request")
public class BloodRequestController {

    private final BloodRequestService bloodRequestService;

    public BloodRequestController(BloodRequestService bloodRequestService) {
        this.bloodRequestService = bloodRequestService;
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('RECIPIENT')")
    public ResponseEntity<ApiResponse<BloodRequestDto>> createRequest(
            @Valid @RequestBody CreateBloodRequestDto dto) {
        BloodRequestDto response = bloodRequestService.createRequest(dto);
        
        return ResponseEntity.ok(ApiResponse.success("Blood request created", response));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECIPIENT')")
    public ResponseEntity<ApiResponse<List<BloodRequestDto>>> getMyRequests() {
        List<BloodRequestDto> requests = bloodRequestService.getMyRequests();
        return ResponseEntity.ok(ApiResponse.success("Requests fetched", requests));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BloodRequestDto>> getRequestById(
            @PathVariable String id) {
        BloodRequestDto dto = bloodRequestService.getRequestById(id);
        return ResponseEntity.ok(ApiResponse.success("Request fetched", dto));
    }

    @PatchMapping("/{id}/accept")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<BloodRequestDto>> acceptRequest(
            @PathVariable String id) {
        BloodRequestDto dto = bloodRequestService.acceptRequest(id);
        return ResponseEntity.ok(ApiResponse.success("Request accepted successfully", dto));
    }

    @GetMapping("/matched")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<List<BloodRequestDto>>> getMatchedRequests() {
        List<BloodRequestDto> requests = bloodRequestService.getMatchedRequestsForDonor();
        return ResponseEntity.ok(ApiResponse.success("Matched requests fetched", requests));
    }
    @PatchMapping("/{id}/fulfill")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<BloodRequestDto>> fulfillRequest(
            @PathVariable String id) {
        BloodRequestDto dto = bloodRequestService.fulfillRequest(id);
        return ResponseEntity.ok(ApiResponse.success("Request marked as fulfilled", dto));
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<List<BloodRequestDto>>> getActiveRequests() {
        List<BloodRequestDto> requests = bloodRequestService.getActiveRequests();
        return ResponseEntity.ok(ApiResponse.success("Active requests fetched", requests));
    }

    @GetMapping("/hospital")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<List<BloodRequestDto>>> getHospitalRequests() {
        List<BloodRequestDto> requests = bloodRequestService.getHospitalRequests();
        return ResponseEntity.ok(ApiResponse.success("Hospital requests fetched", requests));
    }
}
//```
//
//---
//
//## ✅ Postman Tests
//
//### 1. Register Recipient User first
//```
//POST http://localhost:8082/api/auth/register
//Content-Type: application/json
//
//{
//  "name": "Priya Sharma",
//  "email": "priya@gmail.com",
//  "password": "priya123",
//  "phone": "9876511111",
//  "role": "RECIPIENT"
//}
//```
//
//### 2. Login as Recipient → copy token
//
//### 3. Create Blood Request
//```
//POST http://localhost:8082/api/request/create
//Authorization: Bearer <RECIPIENT token>
//Content-Type: application/json
//
//{
//  "bloodGroup": "B+",
//  "unitsNeeded": 2,
//  "urgency": "CRITICAL",
//  "hospitalId": "<hospital id from mongodb>",
//  "latitude": 19.9975,
//  "longitude": 73.7898
//}
//```
//
//### 4. Donor Accepts Request
//```
//PATCH http://localhost:8082/api/request/69bd16b87f862064cce9b329/accept
//Authorization: Bearer <DONOR token>
//```
//
//### 5. Hospital Fulfills Request
//```
//PATCH http://localhost:8082/api/request/<requestId>/fulfill
//Authorization: Bearer <HOSPITAL_ADMIN token>
//```
//
//---
//
//## 💡 How to get Hospital ID
//
//Check MongoDB Compass or run:
//```
//GET http://localhost:8082/api/hospital/public/all