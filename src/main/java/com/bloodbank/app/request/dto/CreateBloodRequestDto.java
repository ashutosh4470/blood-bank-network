package com.bloodbank.app.request.dto;

import com.bloodbank.app.enums.UrgencyLevel;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class CreateBloodRequestDto {

    @NotBlank(message = "Blood group is required")
    private String bloodGroup;

    @Min(value = 1, message = "At least 1 unit required")
    private int unitsNeeded;

    @NotNull(message = "Urgency level is required")
    private UrgencyLevel urgency;

    @NotBlank(message = "Hospital ID is required")
    private String hospitalId;

    private double latitude;
    private double longitude;

    // Getters
    public String getBloodGroup() { return bloodGroup; }
    public int getUnitsNeeded() { return unitsNeeded; }
    public UrgencyLevel getUrgency() { return urgency; }
    public String getHospitalId() { return hospitalId; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }

    // Setters
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setUnitsNeeded(int unitsNeeded) { this.unitsNeeded = unitsNeeded; }
    public void setUrgency(UrgencyLevel urgency) { this.urgency = urgency; }
    public void setHospitalId(String hospitalId) { this.hospitalId = hospitalId; }
    public void setLatitude(double latitude) { this.latitude = latitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
}