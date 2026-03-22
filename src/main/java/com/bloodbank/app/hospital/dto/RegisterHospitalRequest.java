package com.bloodbank.app.hospital.dto;

import jakarta.validation.constraints.NotBlank;

public class RegisterHospitalRequest {

    @NotBlank(message = "Hospital name is required")
    private String hospitalName;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "Pincode is required")
    private String pincode;

    @NotBlank(message = "Contact number is required")
    private String contactNumber;

    private double latitude;
    private double longitude;

    // Getters
    public String getHospitalName() { return hospitalName; }
    public String getAddress() { return address; }
    public String getCity() { return city; }
    public String getPincode() { return pincode; }
    public String getContactNumber() { return contactNumber; }
    public double getLatitude() { return latitude; }
    public double getLongitude() { return longitude; }

    // Setters
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
    public void setAddress(String address) { this.address = address; }
    public void setCity(String city) { this.city = city; }
    public void setPincode(String pincode) { this.pincode = pincode; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
    public void setLatitude(double latitude) { this.latitude = latitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
}