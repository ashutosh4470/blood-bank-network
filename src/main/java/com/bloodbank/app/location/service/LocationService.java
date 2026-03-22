package com.bloodbank.app.location.service;

import com.bloodbank.app.donor.model.DonorProfile;
import com.bloodbank.app.donor.repository.DonorRepository;
import org.springframework.data.geo.Distance;
import org.springframework.data.geo.Metrics;
import org.springframework.data.geo.Point;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LocationService {

    private final DonorRepository donorRepository;

    public LocationService(DonorRepository donorRepository) {
        this.donorRepository = donorRepository;
    }

    // Find nearby donors by blood group within given radius
    public List<DonorProfile> findNearbyDonors(double latitude,
                                                double longitude,
                                                double radiusInKm,
                                                String bloodGroup) {

        // MongoDB uses (longitude, latitude) order — NOT lat/long
        Point location = new Point(longitude, latitude);
        Distance distance = new Distance(radiusInKm, Metrics.KILOMETERS);

        return donorRepository
                .findByLocationNearAndIsAvailableTrueAndBloodGroup(
                        location, distance, bloodGroup
                );
    }

    // Find nearby donors with default 10km radius
    public List<DonorProfile> findNearbyDonors(double latitude,
                                                double longitude,
                                                String bloodGroup) {
        return findNearbyDonors(latitude, longitude, 10.0, bloodGroup);
    }

    // Widen search if not enough donors found
    public List<DonorProfile> findNearbyDonorsWithFallback(double latitude,
                                                            double longitude,
                                                            String bloodGroup,
                                                            int minRequired) {
        // Try 10km first
        List<DonorProfile> donors = findNearbyDonors(latitude, longitude, 10.0, bloodGroup);

        // Widen to 25km
        if (donors.size() < minRequired) {
            donors = findNearbyDonors(latitude, longitude, 25.0, bloodGroup);
        }

        // Widen to 50km
        if (donors.size() < minRequired) {
            donors = findNearbyDonors(latitude, longitude, 50.0, bloodGroup);
        }

        return donors;
    }
}