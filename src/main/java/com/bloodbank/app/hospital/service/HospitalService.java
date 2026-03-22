package com.bloodbank.app.hospital.service;

import com.bloodbank.app.exception.BadRequestException;
import com.bloodbank.app.exception.ResourceNotFoundException;
import com.bloodbank.app.hospital.dto.HospitalDto;
import com.bloodbank.app.hospital.dto.InventoryUpdateRequest;
import com.bloodbank.app.hospital.dto.RegisterHospitalRequest;
import com.bloodbank.app.hospital.model.Hospital;
import com.bloodbank.app.hospital.repository.HospitalRepository;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.data.mongodb.core.geo.GeoJsonPoint;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class HospitalService {

    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;

    public HospitalService(HospitalRepository hospitalRepository,
                           UserRepository userRepository) {
        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
    }

    // Get logged in user
    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // Register hospital
    public HospitalDto registerHospital(RegisterHospitalRequest request) {
        User user = getCurrentUser();

        if (hospitalRepository.existsByUserId(user.getId())) {
            throw new BadRequestException("Hospital profile already exists");
        }

        // Initialize empty inventory for all blood groups
        Map<String, Integer> inventory = new HashMap<>();
        inventory.put("A+", 0);
        inventory.put("A-", 0);
        inventory.put("B+", 0);
        inventory.put("B-", 0);
        inventory.put("O+", 0);
        inventory.put("O-", 0);
        inventory.put("AB+", 0);
        inventory.put("AB-", 0);

        Hospital hospital = new Hospital();
        hospital.setUserId(user.getId());
        hospital.setHospitalName(request.getHospitalName());
        hospital.setAddress(request.getAddress());
        hospital.setCity(request.getCity());
        hospital.setPincode(request.getPincode());
        hospital.setContactNumber(request.getContactNumber());
        hospital.setVerified(false); // Admin verifies later
        hospital.setBloodInventory(inventory);
        hospital.setLocation(
            new GeoJsonPoint(request.getLongitude(), request.getLatitude())
        );
        hospital.setCreatedAt(LocalDateTime.now());

        hospitalRepository.save(hospital);
        return mapToDto(hospital);
    }

    // Get my hospital profile
    public HospitalDto getMyHospital() {
        User user = getCurrentUser();
        Hospital hospital = hospitalRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        return mapToDto(hospital);
    }

    // Update hospital profile
    public HospitalDto updateHospital(RegisterHospitalRequest request) {
        User user = getCurrentUser();
        Hospital hospital = hospitalRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        hospital.setHospitalName(request.getHospitalName());
        hospital.setAddress(request.getAddress());
        hospital.setCity(request.getCity());
        hospital.setPincode(request.getPincode());
        hospital.setContactNumber(request.getContactNumber());
        hospital.setLocation(
            new GeoJsonPoint(request.getLongitude(), request.getLatitude())
        );

        hospitalRepository.save(hospital);
        return mapToDto(hospital);
    }

    // Get blood inventory
    public Map<String, Integer> getInventory() {
        User user = getCurrentUser();
        Hospital hospital = hospitalRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));
        return hospital.getBloodInventory();
    }

    // Update blood inventory
    public Map<String, Integer> updateInventory(InventoryUpdateRequest request) {
        User user = getCurrentUser();
        Hospital hospital = hospitalRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        // Merge incoming updates into existing inventory
        Map<String, Integer> current = hospital.getBloodInventory();
        current.putAll(request.getBloodInventory());
        hospital.setBloodInventory(current);

        hospitalRepository.save(hospital);
        return hospital.getBloodInventory();
    }

    // Get all verified hospitals — public
    public List<HospitalDto> getAllVerifiedHospitals() {
        return hospitalRepository.findByIsVerifiedTrue()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // Get all hospitals — for admin
    public List<HospitalDto> getAllHospitals() {
        return hospitalRepository.findAll()
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    // Map model to DTO
    public HospitalDto mapToDto(Hospital hospital) {
        HospitalDto dto = new HospitalDto();
        dto.setId(hospital.getId());
        dto.setUserId(hospital.getUserId());
        dto.setHospitalName(hospital.getHospitalName());
        dto.setAddress(hospital.getAddress());
        dto.setCity(hospital.getCity());
        dto.setPincode(hospital.getPincode());
        dto.setContactNumber(hospital.getContactNumber());
        dto.setVerified(hospital.isVerified());
        dto.setBloodInventory(hospital.getBloodInventory());
        dto.setCreatedAt(hospital.getCreatedAt());
        return dto;
    }
}