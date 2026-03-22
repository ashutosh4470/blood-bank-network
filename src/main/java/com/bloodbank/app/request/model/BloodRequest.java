package com.bloodbank.app.request.model;

import com.bloodbank.app.enums.RequestStatus;
import com.bloodbank.app.enums.UrgencyLevel;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "blood_requests")
public class BloodRequest {

    @Id
    private String id;

    private String recipientId;
    private String recipientName;

    private String hospitalId;
    private String hospitalName;

    private String bloodGroup;
    private int unitsNeeded;

    private UrgencyLevel urgency;
    private RequestStatus status;

    private List<DonorMatch> matchedDonors = new ArrayList<>();

    private double latitude;
    private double longitude;

    private LocalDateTime createdAt;
    private LocalDateTime fulfilledAt;

    // Constructors
    public BloodRequest() {}

    // Getters
    public String getId() { return id; }
    public String getRecipientId() { return recipientId; }
    public String getRecipientName() { return recipientName; }
    public String getHospitalId() { return hospitalId; }
    public String getHospitalName() { return hospitalName; }
    public String getBloodGroup() { return bloodGroup; }
    public int getUnitsNeeded() { return unitsNeeded; }
    public UrgencyLevel getUrgency() { return urgency; }
    public RequestStatus getStatus() { return status; }
    public List<DonorMatch> getMatchedDonors() { return matchedDonors; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getFulfilledAt() { return fulfilledAt; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setRecipientId(String recipientId) { this.recipientId = recipientId; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }
    public void setHospitalId(String hospitalId) { this.hospitalId = hospitalId; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setUnitsNeeded(int unitsNeeded) { this.unitsNeeded = unitsNeeded; }
    public void setUrgency(UrgencyLevel urgency) { this.urgency = urgency; }
    public void setStatus(RequestStatus status) { this.status = status; }
    public void setMatchedDonors(List<DonorMatch> matchedDonors) { this.matchedDonors = matchedDonors; }
    public void setLatitude(double latitude) { this.latitude = latitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setFulfilledAt(LocalDateTime fulfilledAt) { this.fulfilledAt = fulfilledAt; }
}