package com.bloodbank.app.hospital.dto;

import jakarta.validation.constraints.NotNull;
import java.util.Map;

public class InventoryUpdateRequest {

    @NotNull(message = "Inventory data is required")
    private Map<String, Integer> bloodInventory;

    // Getter
    public Map<String, Integer> getBloodInventory() { return bloodInventory; }

    // Setter
    public void setBloodInventory(Map<String, Integer> bloodInventory) {
        this.bloodInventory = bloodInventory;
    }
}