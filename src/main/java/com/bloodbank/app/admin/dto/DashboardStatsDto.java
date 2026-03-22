package com.bloodbank.app.admin.dto;

public class DashboardStatsDto {

    private long totalUsers;
    private long totalDonors;
    private long totalHospitals;
    private long verifiedHospitals;
    private long pendingHospitals;
    private long totalRequests;
    private long pendingRequests;
    private long matchedRequests;
    private long fulfilledRequests;
    private long expiredRequests;
    private long totalAppointments;

    // Constructors
    public DashboardStatsDto() {}

    // Getters
    public long getTotalUsers() { return totalUsers; }
    public long getTotalDonors() { return totalDonors; }
    public long getTotalHospitals() { return totalHospitals; }
    public long getVerifiedHospitals() { return verifiedHospitals; }
    public long getPendingHospitals() { return pendingHospitals; }
    public long getTotalRequests() { return totalRequests; }
    public long getPendingRequests() { return pendingRequests; }
    public long getMatchedRequests() { return matchedRequests; }
    public long getFulfilledRequests() { return fulfilledRequests; }
    public long getExpiredRequests() { return expiredRequests; }
    public long getTotalAppointments() { return totalAppointments; }

    // Setters
    public void setTotalUsers(long totalUsers) { this.totalUsers = totalUsers; }
    public void setTotalDonors(long totalDonors) { this.totalDonors = totalDonors; }
    public void setTotalHospitals(long totalHospitals) { this.totalHospitals = totalHospitals; }
    public void setVerifiedHospitals(long verifiedHospitals) { this.verifiedHospitals = verifiedHospitals; }
    public void setPendingHospitals(long pendingHospitals) { this.pendingHospitals = pendingHospitals; }
    public void setTotalRequests(long totalRequests) { this.totalRequests = totalRequests; }
    public void setPendingRequests(long pendingRequests) { this.pendingRequests = pendingRequests; }
    public void setMatchedRequests(long matchedRequests) { this.matchedRequests = matchedRequests; }
    public void setFulfilledRequests(long fulfilledRequests) { this.fulfilledRequests = fulfilledRequests; }
    public void setExpiredRequests(long expiredRequests) { this.expiredRequests = expiredRequests; }
    public void setTotalAppointments(long totalAppointments) { this.totalAppointments = totalAppointments; }
}