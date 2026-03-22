package com.bloodbank.app.hospital.repository;

import com.bloodbank.app.hospital.model.Hospital;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface HospitalRepository extends MongoRepository<Hospital, String> {

    Optional<Hospital> findByUserId(String userId);

    boolean existsByUserId(String userId);

    List<Hospital> findByIsVerifiedTrue();

    List<Hospital> findByCity(String city);

    List<Hospital> findByCityAndIsVerifiedTrue(String city);
}