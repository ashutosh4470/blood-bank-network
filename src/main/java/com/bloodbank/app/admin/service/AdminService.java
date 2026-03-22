package com.bloodbank.app.admin.service;

import com.bloodbank.app.admin.dto.DashboardStatsDto;
import com.bloodbank.app.appointment.repository.AppointmentRepository;
import com.bloodbank.app.donor.dto.DonorProfileDto;
import com.bloodbank.app.donor.model.DonorProfile;
import com.bloodbank.app.donor.repository.DonorRepository;
import com.bloodbank.app.enums.RequestStatus;
import com.bloodbank.app.exception.ResourceNotFoundException;
import com.bloodbank.app.hospital.dto.HospitalDto;
import com.bloodbank.app.hospital.model.Hospital;
import com.bloodbank.app.hospital.repository.HospitalRepository;
import com.bloodbank.app.notification.service.EmailService;
import com.bloodbank.app.notification.service.NotificationService;
import com.bloodbank.app.request.dto.BloodRequestDto;
import com.bloodbank.app.request.model.BloodRequest;
import com.bloodbank.app.request.repository.BloodRequestRepository;
import com.bloodbank.app.user.model.User;
import com.bloodbank.app.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DonorRepository donorRepository;
    private final HospitalRepository hospitalRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final AppointmentRepository appointmentRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public AdminService(UserRepository userRepository,
                        DonorRepository donorRepository,
                        HospitalRepository hospitalRepository,
                        BloodRequestRepository bloodRequestRepository,
                        AppointmentRepository appointmentRepository,
                        NotificationService notificationService,
                        EmailService emailService) {
        this.userRepository = userRepository;
        this.donorRepository = donorRepository;
        this.hospitalRepository = hospitalRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.appointmentRepository = appointmentRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    // Get dashboard stats
    public DashboardStatsDto getDashboardStats() {
        DashboardStatsDto stats = new DashboardStatsDto();

        // Users
        stats.setTotalUsers(userRepository.count());
        stats.setTotalDonors(donorRepository.count());

        // Hospitals
        List<Hospital> allHospitals = hospitalRepository.findAll();
        stats.setTotalHospitals(allHospitals.size());
        stats.setVerifiedHospitals(
            allHospitals.stream().filter(Hospital::isVerified).count()
        );
        stats.setPendingHospitals(
            allHospitals.stream().filter(h -> !h.isVerified()).count()
        );

        // Requests
        List<BloodRequest> allRequests = bloodRequestRepository.findAll();
        stats.setTotalRequests(allRequests.size());
        stats.setPendingRequests(
            allRequests.stream()
                .filter(r -> r.getStatus() == RequestStatus.PENDING).count()
        );
        stats.setMatchedRequests(
            allRequests.stream()
                .filter(r -> r.getStatus() == RequestStatus.MATCHED).count()
        );
        stats.setFulfilledRequests(
            allRequests.stream()
                .filter(r -> r.getStatus() == RequestStatus.FULFILLED).count()
        );
        stats.setExpiredRequests(
            allRequests.stream()
                .filter(r -> r.getStatus() == RequestStatus.EXPIRED).count()
        );

        // Appointments
        stats.setTotalAppointments(appointmentRepository.count());

        return stats;
    }

    // Get all users
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get all donors
    public List<DonorProfileDto> getAllDonors() {
        return donorRepository.findAll()
                .stream()
                .map(this::mapDonorToDto)
                .collect(Collectors.toList());
    }

    // Get all hospitals
    public List<HospitalDto> getAllHospitals() {
        return hospitalRepository.findAll()
                .stream()
                .map(this::mapHospitalToDto)
                .collect(Collectors.toList());
    }

    // Get pending hospitals
    public List<HospitalDto> getPendingHospitals() {
        return hospitalRepository.findAll()
                .stream()
                .filter(h -> !h.isVerified())
                .map(this::mapHospitalToDto)
                .collect(Collectors.toList());
    }

    // Verify hospital
    public HospitalDto verifyHospital(String hospitalId) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        hospital.setVerified(true);
        hospitalRepository.save(hospital);

        // Notify hospital admin
        notificationService.createNotification(
            hospital.getUserId(),
            "✅ Your hospital " + hospital.getHospitalName()
                + " has been verified and is now live on the platform!",
            "HOSPITAL_VERIFIED"
        );

        // Send email
        User hospitalUser = userRepository.findById(hospital.getUserId())
                .orElse(null);
        if (hospitalUser != null) {
            emailService.sendEmail(
                hospitalUser.getEmail(),
                "✅ Hospital Verified — Blood Bank Network",
                "Dear " + hospitalUser.getName() + ",\n\n"
                    + "Congratulations! Your hospital " + hospital.getHospitalName()
                    + " has been verified.\n\n"
                    + "You can now manage blood inventory and receive donation requests.\n\n"
                    + "Thank you,\nBlood Bank Network Team"
            );
        }

        return mapHospitalToDto(hospital);
    }

    // Reject hospital
    public HospitalDto rejectHospital(String hospitalId, String reason) {
        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital not found"));

        hospital.setVerified(false);
        hospitalRepository.save(hospital);

        // Notify hospital admin
        notificationService.createNotification(
            hospital.getUserId(),
            "❌ Your hospital " + hospital.getHospitalName()
                + " registration was rejected. Reason: " + reason,
            "HOSPITAL_REJECTED"
        );

        // Send email
        User hospitalUser = userRepository.findById(hospital.getUserId())
                .orElse(null);
        if (hospitalUser != null) {
            emailService.sendEmail(
                hospitalUser.getEmail(),
                "❌ Hospital Registration Rejected — Blood Bank Network",
                "Dear " + hospitalUser.getName() + ",\n\n"
                    + "Your hospital " + hospital.getHospitalName()
                    + " registration has been rejected.\n\n"
                    + "Reason: " + reason + "\n\n"
                    + "Please contact support for more information.\n\n"
                    + "Thank you,\nBlood Bank Network Team"
            );
        }

        return mapHospitalToDto(hospital);
    }

    // Get all blood requests
    public List<BloodRequestDto> getAllRequests() {
        return bloodRequestRepository.findAll()
                .stream()
                .map(this::mapRequestToDto)
                .collect(Collectors.toList());
    }

    // Delete user
    public String deleteUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        userRepository.deleteById(userId);
        return "User " + user.getName() + " deleted successfully";
    }

    // ─── Mappers ───

    private DonorProfileDto mapDonorToDto(DonorProfile profile) {
        DonorProfileDto dto = new DonorProfileDto();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUserId());
        dto.setName(profile.getName());
        dto.setBloodGroup(profile.getBloodGroup());
        dto.setAge(profile.getAge());
        dto.setCity(profile.getCity());
        dto.setPincode(profile.getPincode());
        dto.setAvailable(profile.isAvailable());
        dto.setLastDonatedAt(profile.getLastDonatedAt());
        dto.setTotalDonations(profile.getTotalDonations());
        dto.setBadges(profile.getBadges());
        dto.setDonationHistory(profile.getDonationHistory());
        dto.setCreatedAt(profile.getCreatedAt());
        return dto;
    }

    private HospitalDto mapHospitalToDto(Hospital hospital) {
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

    private BloodRequestDto mapRequestToDto(BloodRequest request) {
        BloodRequestDto dto = new BloodRequestDto();
        dto.setId(request.getId());
        dto.setRecipientId(request.getRecipientId());
        dto.setRecipientName(request.getRecipientName());
        dto.setHospitalId(request.getHospitalId());
        dto.setHospitalName(request.getHospitalName());
        dto.setBloodGroup(request.getBloodGroup());
        dto.setUnitsNeeded(request.getUnitsNeeded());
        dto.setUrgency(request.getUrgency());
        dto.setStatus(request.getStatus());
        dto.setMatchedDonors(request.getMatchedDonors());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setFulfilledAt(request.getFulfilledAt());
        return dto;
    }
}