package com.bloodbank.app.hospital.dto;

import java.time.LocalDateTime;
import java.util.Map;

public class HospitalDto {

    private String id;
    private String userId;
    private String hospitalName;
    private String address;
    private String city;
    private String pincode;
    private String contactNumber;
    private boolean isVerified;
    private Map<String, Integer> bloodInventory;
    private LocalDateTime createdAt;

    // Constructors
    public HospitalDto() {}

    // Getters
    public String getId() { return id; }
    public String getUserId() { return userId; }
    public String getHospitalName() { return hospitalName; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public String getPincode() { return pincode; }
    public String getContactNumber() { return contactNumber; }
    public boolean isVerified() { return isVerified; }
    public Map<String, Integer> getBloodInventory() { return bloodInventory; }
    public LocalDateTime getCreatedAt() { return createdAt; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setUserId(String userId) { this.userId = userId; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public void setAddress(String address) { this.address = address; }
    public void setCity(String city) { this.city = city; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
    public void setVerified(boolean verified) { isVerified = verified; }
    public void setBloodInventory(Map<String, Integer> bloodInventory) { this.bloodInventory = bloodInventory; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}