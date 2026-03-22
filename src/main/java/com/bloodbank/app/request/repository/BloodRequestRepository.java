package com.bloodbank.app.request.repository;

import com.bloodbank.app.enums.RequestStatus;
import com.bloodbank.app.request.model.BloodRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface BloodRequestRepository extends MongoRepository<BloodRequest, String> {

    List<BloodRequest> findByRecipientId(String recipientId);

    List<BloodRequest> findByHospitalId(String hospitalId);

    List<BloodRequest> findByStatus(RequestStatus status);

    List<BloodRequest> findByBloodGroupAndStatus(String bloodGroup, RequestStatus status);

    // For scheduler — find expired requests
    List<BloodRequest> findByStatusAndCreatedAtBefore(
            RequestStatus status, LocalDateTime dateTime);
}