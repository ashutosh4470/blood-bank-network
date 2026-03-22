package com.bloodbank.app.admin.dto;

public class HospitalVerifyRequest {

    private String reason; // optional reason for rejection

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}