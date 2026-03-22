package com.bloodbank.app.appointment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class CreateAppointmentRequest {

    @NotBlank(message = "Request ID is required")
    private String requestId;

    @NotBlank(message = "Hospital ID is required")
    private String hospitalId;

    @NotNull(message = "Scheduled time is required")
    private LocalDateTime scheduledAt;

    // Getters
    public String getRequestId() { return requestId; }
    public String getHospitalId() { return hospitalId; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }

    // Setters
    public void setRequestId(String requestId) { this.requestId = requestId; }
    public void setHospitalId(String hospitalId) { this.hospitalId = hospitalId; }
    public void setScheduledAt(LocalDateTime scheduledAt) { this.scheduledAt = scheduledAt; }
}