package com.medislot.service.patient.impl;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.patient.CreateAppointmentRequest;
import com.medislot.entity.Appointment;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.DuplicateRequestException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.mapper.common.AppointmentMapper;
import com.medislot.repository.common.AppointmentRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.PatientRepository;
import com.medislot.service.common.SlotService;
import com.medislot.service.patient.BookingService;
import com.medislot.service.patient.rule.BookingContext;
import com.medislot.service.patient.rule.BookingRule;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;
    private final AppointmentRepository appointmentRepo;
    private final SlotService slotService;
    private final List<BookingRule> rules;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public AppointmentResponse create(Long patientId, CreateAppointmentRequest req) {
        Patient patient = patientRepo.findByIdForUpdate(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Doctor doctor = doctorRepo.findActiveById(req.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        LocalDate date = LocalDate.parse(req.getAppointmentDate());
        LocalTime startTime = LocalTime.parse(req.getStartTime(), TIME);
        BookingContext ctx = new BookingContext(patient, doctor, date, startTime);
        rules.forEach(rule -> rule.check(ctx));

        LocalTime end = slotService.requireValidSlot(doctor.getId(), date, startTime);

        Appointment appointment = new Appointment();
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentDate(date);
        appointment.setStartTime(startTime);
        appointment.setEndTime(end);
        appointment.setReason(req.getReason().trim());
        appointment.setStatus(AppointmentStatus.PENDING);

        try {
            Appointment saved = appointmentRepo.saveAndFlush(appointment);
            entityManager.refresh(saved);
            return AppointmentMapper.toResponse(saved);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateRequestException("You already requested this slot");
        }
    }
}
