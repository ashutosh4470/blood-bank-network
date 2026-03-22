package com.bloodbank.app.appointment.repository;

import com.bloodbank.app.appointment.model.Appointment;
import com.bloodbank.app.enums.AppointmentStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AppointmentRepository extends MongoRepository<Appointment, String> {

    List<Appointment> findByDonorUserId(String donorUserId);

    List<Appointment> findByHospitalId(String hospitalId);

    List<Appointment> findByRequestId(String requestId);

    List<Appointment> findByDonorUserIdAndStatus(String donorUserId, AppointmentStatus status);

    List<Appointment> findByHospitalIdAndStatus(String hospitalId, AppointmentStatus status);
}