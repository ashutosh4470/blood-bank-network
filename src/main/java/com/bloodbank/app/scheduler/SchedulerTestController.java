package com.bloodbank.app.scheduler;

import com.bloodbank.app.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/scheduler")
public class SchedulerTestController {

    private final BloodBankScheduler scheduler;

    public SchedulerTestController(BloodBankScheduler scheduler) {
        this.scheduler = scheduler;
    }

    @PostMapping("/expired")
    public ResponseEntity<ApiResponse<String>> testExpired() {
        scheduler.checkExpiredRequests();
        return ResponseEntity.ok(ApiResponse.success("Expired requests check triggered"));
    }

    @PostMapping("/cooldowns")
    public ResponseEntity<ApiResponse<String>> testCooldowns() {
        scheduler.checkDonorCooldowns();
        return ResponseEntity.ok(ApiResponse.success("Donor cooldowns check triggered"));
    }

    @PostMapping("/low-stock")
    public ResponseEntity<ApiResponse<String>> testLowStock() {
        scheduler.sendLowStockAlerts();
        return ResponseEntity.ok(ApiResponse.success("Low stock alerts check triggered"));
    }

    @PostMapping("/daily-summary")
    public ResponseEntity<ApiResponse<String>> testDailySummary() {
        scheduler.sendDailySummary();
        return ResponseEntity.ok(ApiResponse.success("Daily summary triggered"));
    }
}