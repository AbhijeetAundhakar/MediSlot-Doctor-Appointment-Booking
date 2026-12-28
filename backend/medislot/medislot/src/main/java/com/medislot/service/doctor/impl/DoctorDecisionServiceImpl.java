package com.medislot.service.doctor.impl;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.doctor.RejectRequest;
import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.InvalidStatusTransitionException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.exception.SlotAlreadyBookedException;
import com.medislot.mapper.common.AppointmentMapper;
import com.medislot.repository.common.AppointmentRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.doctor.DoctorDecisionService;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class DoctorDecisionServiceImpl implements DoctorDecisionService {

    private final DoctorRepository doctorRepo;
    private final AppointmentRepository appointmentRepo;
    private final Clock clock;

    @Override
    @Transactional
    public AppointmentResponse approve(Long doctorId, Long appointmentId) {
        Appointment appointment = lockPendingAppointment(doctorId, appointmentId);
        ensureNotPassed(appointment);
        ensureSlotIsFree(appointment);
        ensurePatientIsFree(appointment);

        confirm(appointment);
        appointmentRepo.rejectOtherPending(doctorId, appointment.getAppointmentDate(),
                appointment.getStartTime(), appointmentId);

        return AppointmentMapper.toResponse(appointment);
    }

    @Override
    @Transactional
    public AppointmentResponse reject(Long doctorId, Long appointmentId, RejectRequest req) {
        Appointment appointment = lockPendingAppointment(doctorId, appointmentId);
        appointment.setStatus(AppointmentStatus.REJECTED);
        appointment.setDoctorRemark(req.getRemark().trim());
        return AppointmentMapper.toResponse(appointment);
    }

    /** Always locks the doctor row before the appointment row. Another order can deadlock two decisions. */
    private Appointment lockPendingAppointment(Long doctorId, Long appointmentId) {
        doctorRepo.findByIdForUpdate(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
        Appointment appointment = appointmentRepo.findByIdForUpdate(appointmentId)
                .filter(found -> found.getDoctor().getId().equals(doctorId))
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
        ensurePending(appointment);
        return appointment;
    }

    private void ensurePending(Appointment appointment) {
        if (appointment.getStatus() != AppointmentStatus.PENDING) {
            throw new InvalidStatusTransitionException(
                    "This request is already " + appointment.getStatus().name().toLowerCase());
        }
    }

    private void ensureNotPassed(Appointment appointment) {
        LocalDateTime startsAt = LocalDateTime.of(appointment.getAppointmentDate(), appointment.getStartTime());
        if (startsAt.isBefore(LocalDateTime.now(clock))) {
            throw new BusinessRuleException("This slot time has already passed");
        }
    }

    private void ensureSlotIsFree(Appointment appointment) {
        if (appointmentRepo.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
                appointment.getDoctor().getId(), appointment.getAppointmentDate(),
                appointment.getStartTime(), AppointmentStatus.CONFIRMED)) {
            throw new SlotAlreadyBookedException();
        }
    }

    private void ensurePatientIsFree(Appointment appointment) {
        if (appointmentRepo.existsByPatientIdAndAppointmentDateAndStartTimeAndStatus(
                appointment.getPatient().getId(), appointment.getAppointmentDate(),
                appointment.getStartTime(), AppointmentStatus.CONFIRMED)) {
            throw new BusinessRuleException("This patient already has a confirmed appointment at this time");
        }
    }

    private void confirm(Appointment appointment) {
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        try {
            appointmentRepo.saveAndFlush(appointment);
        } catch (DataIntegrityViolationException e) {
            throw new SlotAlreadyBookedException();
        }
    }
}
