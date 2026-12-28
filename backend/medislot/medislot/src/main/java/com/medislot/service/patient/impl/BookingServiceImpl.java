package com.medislot.service.patient.impl;

import com.medislot.config.AppProperties;
import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.patient.CreateAppointmentRequest;
import com.medislot.entity.Appointment;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.DuplicateRequestException;
import com.medislot.exception.InvalidStatusTransitionException;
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

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import static com.medislot.util.TimeFormats.HOUR_MINUTE;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private final PatientRepository patientRepo;
    private final DoctorRepository doctorRepo;
    private final AppointmentRepository appointmentRepo;
    private final SlotService slotService;
    private final List<BookingRule> rules;
    private final EntityManager entityManager;
    private final AppProperties props;
    private final Clock clock;

    @Override
    @Transactional
    public AppointmentResponse create(Long patientId, CreateAppointmentRequest req) {
        BookingContext ctx = buildBookingContext(patientId, req);
        checkBookingRules(ctx);
        LocalTime endTime = slotService.getSlotEndTime(ctx.getDoctor().getId(), ctx.getDate(), ctx.getStartTime());
        Appointment appointment = buildPendingAppointment(ctx, endTime, req.getReason());
        return AppointmentMapper.toResponse(saveAppointment(appointment));
    }

    /** Takes no lock: if the doctor decides at the same moment, the version check fails the slower one with a 409. */
    @Override
    @Transactional
    public AppointmentResponse cancel(Long patientId, Long appointmentId) {
        Appointment appointment = findOwnAppointment(patientId, appointmentId);
        ensureCancellable(appointment);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        return AppointmentMapper.toResponse(appointmentRepo.saveAndFlush(appointment));
    }

    private Appointment findOwnAppointment(Long patientId, Long appointmentId) {
        return appointmentRepo.findById(appointmentId)
                .filter(found -> found.getPatient().getId().equals(patientId))
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
    }

    private void ensureCancellable(Appointment appointment) {
        switch (appointment.getStatus()) {
            case PENDING -> { }
            case CONFIRMED -> ensureBeforeCutoff(appointment);
            case REJECTED, CANCELLED -> throw new InvalidStatusTransitionException(
                    "This appointment is already " + appointment.getStatus().name().toLowerCase());
        }
    }

    private void ensureBeforeCutoff(Appointment appointment) {
        int cutoffHours = props.getCancelCutoffHours();
        LocalDateTime startsAt = LocalDateTime.of(appointment.getAppointmentDate(), appointment.getStartTime());
        if (LocalDateTime.now(clock).isAfter(startsAt.minusHours(cutoffHours))) {
            throw new BusinessRuleException(
                    "A confirmed appointment can be cancelled only until " + cutoffHours + " hours before it starts");
        }
    }

    private BookingContext buildBookingContext(Long patientId, CreateAppointmentRequest req) {
        Patient patient = lockPatient(patientId);
        Doctor doctor = findActiveDoctor(req.getDoctorId());
        LocalDate date = LocalDate.parse(req.getAppointmentDate());
        LocalTime startTime = LocalTime.parse(req.getStartTime(), HOUR_MINUTE);
        return new BookingContext(patient, doctor, date, startTime);
    }

    /** Locks the patient row so two parallel requests cannot both pass the pending-limit rule. */
    private Patient lockPatient(Long patientId) {
        return patientRepo.findByIdForUpdate(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));
    }

    private Doctor findActiveDoctor(Long doctorId) {
        return doctorRepo.findActiveById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    private void checkBookingRules(BookingContext ctx) {
        rules.forEach(rule -> rule.check(ctx));
    }

    private Appointment buildPendingAppointment(BookingContext ctx, LocalTime endTime, String reason) {
        Appointment appointment = new Appointment();
        appointment.setDoctor(ctx.getDoctor());
        appointment.setPatient(ctx.getPatient());
        appointment.setAppointmentDate(ctx.getDate());
        appointment.setStartTime(ctx.getStartTime());
        appointment.setEndTime(endTime);
        appointment.setReason(reason.trim());
        appointment.setStatus(AppointmentStatus.PENDING);
        return appointment;
    }

    /** Saves and re-reads the row so database defaults such as createdAt are filled in. */
    private Appointment saveAppointment(Appointment appointment) {
        try {
            Appointment saved = appointmentRepo.saveAndFlush(appointment);
            entityManager.refresh(saved);
            return saved;
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateRequestException("You already requested this slot");
        }
    }
}
