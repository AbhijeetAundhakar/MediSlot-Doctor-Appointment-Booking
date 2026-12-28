package com.medislot.service.doctor;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.doctor.RejectRequest;
import com.medislot.entity.Appointment;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;
import com.medislot.entity.Specialization;
import com.medislot.entity.User;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.InvalidStatusTransitionException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.exception.SlotAlreadyBookedException;
import com.medislot.repository.common.AppointmentRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.doctor.impl.DoctorDecisionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InOrder;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorDecisionServiceTest {

    private static final Long DOCTOR_ID = 1L;
    private static final Long OTHER_DOCTOR_ID = 2L;
    private static final Long PATIENT_ID = 7L;
    private static final Long APPOINTMENT_ID = 101L;
    private static final LocalDate DATE = LocalDate.of(2026, 1, 10);
    private static final LocalTime START = LocalTime.of(10, 0);
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-01-09T10:00:00Z"), ZoneOffset.UTC);

    @Mock private DoctorRepository doctorRepo;
    @Mock private AppointmentRepository appointmentRepo;

    private DoctorDecisionService decisionService;
    private Appointment appointment;

    @BeforeEach
    void createPendingRequest() {
        decisionService = new DoctorDecisionServiceImpl(doctorRepo, appointmentRepo, CLOCK);
        appointment = pendingAppointment();
        when(doctorRepo.findByIdForUpdate(any())).thenReturn(Optional.of(appointment.getDoctor()));
        when(appointmentRepo.findByIdForUpdate(APPOINTMENT_ID)).thenReturn(Optional.of(appointment));
    }

    @Test
    void shouldConfirmPendingRequest() {
        AppointmentResponse response = decisionService.approve(DOCTOR_ID, APPOINTMENT_ID);

        assertEquals("CONFIRMED", response.getStatus());
    }

    @Test
    void shouldRejectOtherRequestsForTheApprovedSlot() {
        decisionService.approve(DOCTOR_ID, APPOINTMENT_ID);

        verify(appointmentRepo).rejectOtherPending(DOCTOR_ID, DATE, START, APPOINTMENT_ID);
    }

    @Test
    void shouldLockDoctorBeforeAppointment() {
        decisionService.approve(DOCTOR_ID, APPOINTMENT_ID);

        InOrder order = inOrder(doctorRepo, appointmentRepo);
        order.verify(doctorRepo).findByIdForUpdate(DOCTOR_ID);
        order.verify(appointmentRepo).findByIdForUpdate(APPOINTMENT_ID);
    }

    @Test
    void shouldHideRequestOfAnotherDoctor() {
        assertThrows(ResourceNotFoundException.class,
                () -> decisionService.approve(OTHER_DOCTOR_ID, APPOINTMENT_ID));
    }

    @Test
    void shouldNotDecideTheSameRequestTwice() {
        appointment.setStatus(AppointmentStatus.CONFIRMED);

        assertThrows(InvalidStatusTransitionException.class,
                () -> decisionService.reject(DOCTOR_ID, APPOINTMENT_ID, rejectRequest("Not free")));
    }

    @Test
    void shouldNotApprovePassedSlot() {
        appointment.setAppointmentDate(LocalDate.of(2026, 1, 8));

        assertThrows(BusinessRuleException.class, () -> decisionService.approve(DOCTOR_ID, APPOINTMENT_ID));
    }

    @Test
    void shouldNotApproveTakenSlot() {
        when(appointmentRepo.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
                DOCTOR_ID, DATE, START, AppointmentStatus.CONFIRMED)).thenReturn(true);

        assertThrows(SlotAlreadyBookedException.class, () -> decisionService.approve(DOCTOR_ID, APPOINTMENT_ID));
    }

    @Test
    void shouldNotApproveWhenPatientIsBookedElsewhere() {
        when(appointmentRepo.existsByPatientIdAndAppointmentDateAndStartTimeAndStatus(
                PATIENT_ID, DATE, START, AppointmentStatus.CONFIRMED)).thenReturn(true);

        assertThrows(BusinessRuleException.class, () -> decisionService.approve(DOCTOR_ID, APPOINTMENT_ID));
    }

    @Test
    void shouldReportTakenSlotWhenApprovalLosesTheRace() {
        when(appointmentRepo.saveAndFlush(any())).thenThrow(new DataIntegrityViolationException("confirmed slot"));

        assertThrows(SlotAlreadyBookedException.class, () -> decisionService.approve(DOCTOR_ID, APPOINTMENT_ID));

        verify(appointmentRepo, never()).rejectOtherPending(any(), any(), any(), any());
    }

    @Test
    void shouldRejectRequestWithTrimmedRemark() {
        AppointmentResponse response =
                decisionService.reject(DOCTOR_ID, APPOINTMENT_ID, rejectRequest("  On leave that day "));

        assertEquals("REJECTED", response.getStatus());
        assertEquals("On leave that day", response.getDoctorRemark());
    }

    private RejectRequest rejectRequest(String remark) {
        RejectRequest request = new RejectRequest();
        request.setRemark(remark);
        return request;
    }

    private Appointment pendingAppointment() {
        Doctor doctor = new Doctor();
        doctor.setId(DOCTOR_ID);
        doctor.setUser(new User());
        doctor.setSpecialization(new Specialization());

        Patient patient = new Patient();
        patient.setId(PATIENT_ID);
        patient.setUser(new User());

        Appointment pending = new Appointment();
        pending.setId(APPOINTMENT_ID);
        pending.setDoctor(doctor);
        pending.setPatient(patient);
        pending.setAppointmentDate(DATE);
        pending.setStartTime(START);
        pending.setEndTime(START.plusMinutes(30));
        return pending;
    }
}
