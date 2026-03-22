package com.bloodbank.app.appointment.model;

import com.bloodbank.app.enums.AppointmentStatus;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "appointments")
public class Appointment {

    @Id
    private String id;

    private String donorId;
    private String donorUserId;
    private String donorName;

    private String hospitalId;
    private String hospitalName;

    private String requestId;
    private String bloodGroup;

    private AppointmentStatus status;

    private LocalDateTime scheduledAt;
    private LocalDateTime completedAt;
    private LocalDateTime createdAt;

    // Constructors
    public Appointment() {}

    // Getters
    public String getId() { return id; }
    public String getDonorId() { return donorId; }
    public String getDonorUserId() { return donorUserId; }
    public String getDonorName() { return donorName; }
    public String getHospitalId() { return hospitalId; }
    public String getHospitalName() { return hospitalName; }
    public String getRequestId() { return requestId; }
    public String getBloodGroup() { return bloodGroup; }
    public AppointmentStatus getStatus() { return status; }
    public LocalDateTime getScheduledAt() { return scheduledAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setDonorId(String donorId) { this.donorId = donorId; }
    public void setDonorUserId(String donorUserId) { this.donorUserId = donorUserId; }
    public void setDonorName(String donorName) { this.donorName = donorName; }
    public void setHospitalId(String hospitalId) { this.hospitalId = hospitalId; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public void setRequestId(String requestId) { this.requestId = requestId; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setStatus(AppointmentStatus status) { this.status = status; }
    public void setScheduledAt(LocalDateTime scheduledAt) { this.scheduledAt = scheduledAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}