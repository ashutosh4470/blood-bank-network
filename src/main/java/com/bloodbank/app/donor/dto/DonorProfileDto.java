package com.bloodbank.app.donor.dto;

import com.bloodbank.app.donor.model.DonationRecord;

import java.time.LocalDateTime;
import java.util.List;

public class DonorProfileDto {

    private String id;
    private String userId;
    private String name;
    private String bloodGroup;
    private int age;
    private String city;
    private String pincode;
    private boolean isAvailable;
    private LocalDateTime lastDonatedAt;
    private int totalDonations;
    private List<String> badges;
    private List<DonationRecord> donationHistory;
    private LocalDateTime createdAt;

    // Constructors
    public DonorProfileDto() {}

    // Getters
    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getName() { return name; }
    public String getBloodGroup() { return bloodGroup; }
    public int getAge() { return age; }
    public String getCity() { return city; }
    public String getPincode() { return pincode; }
    public boolean isAvailable() { return isAvailable; }
    public LocalDateTime getLastDonatedAt() { return lastDonatedAt; }
    public int getTotalDonations() { return totalDonations; }
    public List<String> getBadges() { return badges; }
    public List<DonationRecord> getDonationHistory() { return donationHistory; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setUserId(String userId) { this.userId = userId; }
    public void setName(String name) { this.name = name; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setAge(int age) { this.age = age; }
    public void setCity(String city) { this.city = city; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public void setAvailable(boolean available) { isAvailable = available; }
    public void setLastDonatedAt(LocalDateTime lastDonatedAt) { this.lastDonatedAt = lastDonatedAt; }
    public void setTotalDonations(int totalDonations) { this.totalDonations = totalDonations; }
    public void setBadges(List<String> badges) { this.badges = badges; }
    public void setDonationHistory(List<DonationRecord> donationHistory) { this.donationHistory = donationHistory; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}