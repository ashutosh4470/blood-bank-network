package com.bloodbank.app.request.model;

import java.time.LocalDateTime;

public class DonorMatch {

    private String donorId;
    private String donorName;
    private String status; // NOTIFIED, ACCEPTED, REJECTED
    private LocalDateTime notifiedAt;
    private LocalDateTime respondedAt;

    // Constructors
    public DonorMatch() {}

    public DonorMatch(String donorId, String donorName,
                      String status, LocalDateTime notifiedAt) {
        this.donorId = donorId;
        this.donorName = donorName;
        this.status = status;
        this.notifiedAt = notifiedAt;
    }

    // Getters
    public String getDonorId() { return donorId; }
    public String getDonorName() { return donorName; }
    public String getStatus() { return status; }
    public LocalDateTime getNotifiedAt() { return notifiedAt; }
    public LocalDateTime getRespondedAt() { return respondedAt; }

    // Setters
    public void setDonorId(String donorId) { this.donorId = donorId; }
    public void setDonorName(String donorName) { this.donorName = donorName; }
    public void setStatus(String status) { this.status = status; }
    public void setNotifiedAt(LocalDateTime notifiedAt) { this.notifiedAt = notifiedAt; }
    public void setRespondedAt(LocalDateTime respondedAt) { this.respondedAt = respondedAt; }
}