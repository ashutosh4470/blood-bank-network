package com.bloodbank.app.donor.model;

import java.time.LocalDateTime;

public class DonationRecord {

    private String hospitalId;
    private String hospitalName;
    private String bloodGroup;
    private int units;
    private LocalDateTime donatedAt;

    // Constructors
    public DonationRecord() {}

    public DonationRecord(String hospitalId, String hospitalName,
                          String bloodGroup, int units, LocalDateTime donatedAt) {
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.bloodGroup = bloodGroup;
        this.units = units;
        this.donatedAt = donatedAt;
    }

    // Getters
    public String getHospitalId() { return hospitalId; }
    public String getHospitalName() { return hospitalName; }
    public String getBloodGroup() { return bloodGroup; }
    public int getUnits() { return units; }
    public LocalDateTime getDonatedAt() { return donatedAt; }

    // Setters
    public void setHospitalId(String hospitalId) { this.hospitalId = hospitalId; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setUnits(int units) { this.units = units; }
    public void setDonatedAt(LocalDateTime donatedAt) { this.donatedAt = donatedAt; }
}