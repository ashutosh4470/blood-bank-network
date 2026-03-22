package com.bloodbank.app.donor.repository;

import com.bloodbank.app.donor.model.DonorProfile;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.Point;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface DonorRepository extends MongoRepository<DonorProfile, String> {

    Optional<DonorProfile> findByUserId(String userId);

    boolean existsByUserId(String userId);

    // Geo query — find nearby available donors by blood group
    List<DonorProfile> findByLocationNearAndIsAvailableTrueAndBloodGroup(
            Point location,
            Distance distance,
            String bloodGroup
    );

    // All available donors by blood group
    List<DonorProfile> findByBloodGroupAndIsAvailableTrue(String bloodGroup);

    // All donors in a city
    List<DonorProfile> findByCity(String city);
}