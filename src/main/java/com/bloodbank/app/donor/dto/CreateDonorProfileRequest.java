package com.bloodbank.app.donor.dto;

import jakarta.validation.constraints.*;

public class CreateDonorProfileRequest {

    @NotBlank(message = "Blood group is required")
    private String bloodGroup;

    @Min(value = 18, message = "Minimum age is 18")
    @Max(value = 65, message = "Maximum age is 65")
    private int age;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "Pincode is required")
    private String pincode;

    private double latitude;
    private double longitude;

    // Getters
    public String getBloodGroup() { return bloodGroup; }
    public int getAge() { return age; }
    public String getCity() { return city; }
    public String getPincode() { return pincode; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }

    // Setters
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }
    public void setAge(int age) { this.age = age; }
    public void setCity(String city) { this.city = city; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public void setLatitude(double latitude) { this.latitude = latitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
}