package com.bloodbank.app.appointment.controller;

import com.bloodbank.app.appointment.dto.AppointmentDto;
import com.bloodbank.app.appointment.dto.CreateAppointmentRequest;
import com.bloodbank.app.appointment.service.AppointmentService;
import com.bloodbank.app.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointment")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<AppointmentDto>> createAppointment(
            @Valid @RequestBody CreateAppointmentRequest request) {
        AppointmentDto dto = appointmentService.createAppointment(request);
        return ResponseEntity.ok(ApiResponse.success("Appointment created successfully", dto));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getMyAppointments() {
        List<AppointmentDto> appointments = appointmentService.getMyAppointments();
        return ResponseEntity.ok(ApiResponse.success("Appointments fetched", appointments));
    }

    @GetMapping("/hospital")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<List<AppointmentDto>>> getHospitalAppointments() {
        List<AppointmentDto> appointments = appointmentService.getHospitalAppointments();
        return ResponseEntity.ok(ApiResponse.success("Hospital appointments fetched", appointments));
    }

    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasRole('HOSPITAL_ADMIN')")
    public ResponseEntity<ApiResponse<AppointmentDto>> completeAppointment(
            @PathVariable String id) {
        AppointmentDto dto = appointmentService.completeAppointment(id);
        return ResponseEntity.ok(ApiResponse.success("Appointment marked as completed", dto));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<ApiResponse<AppointmentDto>> cancelAppointment(
            @PathVariable String id) {
        AppointmentDto dto = appointmentService.cancelAppointment(id);
        return ResponseEntity.ok(ApiResponse.success("Appointment cancelled", dto));
    }
}
//```
//
//---
//
//## ✅ Postman Tests
//
//### 1. Create Appointment (as Donor)
//```
//POST http://localhost:8082/api/appointment/create
//Authorization: Bearer <DONOR token>
//Content-Type: application/json
//
//{
//  "requestId": "<blood request id>",
//  "hospitalId": "<hospital id>",
//  "scheduledAt": "2026-03-25T10:00:00"
//}
//```
//
//### 2. Get My Appointments (as Donor)
//```
//GET http://localhost:8082/api/appointment/my
//Authorization: Bearer <DONOR token>
//```
//
//### 3. Get Hospital Appointments (as Hospital Admin)
//```
//GET http://localhost:8082/api/appointment/hospital
//Authorization: Bearer <HOSPITAL_ADMIN token>
//```
//
//### 4. Complete Appointment (as Hospital Admin)
//```
//PATCH http://localhost:8082/api/appointment/<appointmentId>/complete
//Authorization: Bearer <HOSPITAL_ADMIN token>
//```
//
//### 5. Cancel Appointment (as Donor)
//```
//PATCH http://localhost:8082/api/appointment/<appointmentId>/cancel
//Authorization: Bearer <DONOR token>
//```
//
//---
//
//## 💡 Full Flow to Test
//```
//1. Donor accepts blood request     → PATCH /api/request/{id}/accept
//2. Donor creates appointment       → POST /api/appointment/create
//3. Hospital views appointments     → GET /api/appointment/hospital
//4. Hospital marks as completed     → PATCH /api/appointment/{id}/complete
//5. Check donor profile             → GET /api/donor/profile
//   → totalDonations incremented ✅
//   → lastDonatedAt updated ✅
//   → isAvailable set to false ✅
//   → badge awarded if milestone ✅
//6. Check donor notifications       → GET /api/notifications
//   → Donation completed notification ✅
//   → Badge notification if earned ✅