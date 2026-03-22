package com.bloodbank.app.hospital.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexType;
import org.springframework.data.mongodb.core.index.GeoSpatialIndexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Document(collection = "hospitals")
public class Hospital {

    @Id
    private String id;

    private String userId;
    private String hospitalName;
    private String address;
    private String city;
    private String pincode;
    private String contactNumber;
    private boolean isVerified;

    // Embedded blood inventory
    // e.g { "A+": 10, "B+": 5, "O+": 0 }
    private Map<String, Integer> bloodInventory = new HashMap<>();

    @GeoSpatialIndexed(type = GeoSpatialIndexType.GEO_2DSPHERE)
    private GeoJsonPoint location;

    private LocalDateTime createdAt;

    // Constructors
    public Hospital() {}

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
    public GeoJsonPoint getLocation() { return location; }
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
    public void setLocation(GeoJsonPoint location) { this.location = location; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}