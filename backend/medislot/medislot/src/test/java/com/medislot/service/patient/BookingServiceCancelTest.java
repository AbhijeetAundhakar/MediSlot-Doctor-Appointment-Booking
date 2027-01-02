package com.medislot.service.patient;

import com.medislot.config.AppProperties;
import com.medislot.entity.Appointment;
import com.medislot.entity.Doctor;
import com.medislot.entity.Patient;
import com.medislot.entity.Specialization;
import com.medislot.entity.User;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.InvalidStatusTransitionException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.common.AppointmentRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.repository.common.PatientRepository;
import com.medislot.service.common.SlotService;
import com.medislot.service.patient.impl.BookingServiceImpl;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceCancelTest {

    private static final Long PATIENT_ID = 7L;
    private static final Long OTHER_PATIENT_ID = 8L;
    private static final Long APPOINTMENT_ID = 101L;
    private static final ZoneId CLINIC_ZONE = ZoneId.of("Asia/Kolkata");
    private static final LocalDateTime STARTS_AT = LocalDateTime.of(2026, 1, 10, 10, 0);
    private static final LocalDateTime CUTOFF = STARTS_AT.minusHours(2);

    @Mock private PatientRepository patientRepo;
    @Mock private DoctorRepository doctorRepo;
    @Mock private AppointmentRepository appointmentRepo;
    @Mock private SlotService slotService;
    @Mock private EntityManager entityManager;

    @Test
    void shouldCancelPendingRequestAfterTheCutoff() {
        Appointment appointment = existingAppointment(AppointmentStatus.PENDING);
        when(appointmentRepo.saveAndFlush(appointment)).thenReturn(appointment);

        assertEquals("CANCELLED", serviceAt(STARTS_AT).cancel(PATIENT_ID, APPOINTMENT_ID).getStatus());
    }

    @Test
    void shouldCancelConfirmedAppointmentExactlyAtTheCutoff() {
        Appointment appointment = existingAppointment(AppointmentStatus.CONFIRMED);
        when(appointmentRepo.saveAndFlush(appointment)).thenReturn(appointment);

        assertEquals("CANCELLED", serviceAt(CUTOFF).cancel(PATIENT_ID, APPOINTMENT_ID).getStatus());
    }

    @Test
    void shouldRefuseConfirmedAppointmentAfterTheCutoff() {
        Appointment appointment = existingAppointment(AppointmentStatus.CONFIRMED);
        BookingService service = serviceAt(CUTOFF.plusSeconds(1));

        assertThrows(BusinessRuleException.class, () -> service.cancel(PATIENT_ID, APPOINTMENT_ID));
        assertEquals(AppointmentStatus.CONFIRMED, appointment.getStatus());
    }

    @ParameterizedTest
    @EnumSource(value = AppointmentStatus.class, names = {"REJECTED", "CANCELLED"})
    void shouldRefuseFinalStatus(AppointmentStatus status) {
        existingAppointment(status);
        BookingService service = serviceAt(CUTOFF);

        assertThrows(InvalidStatusTransitionException.class, () -> service.cancel(PATIENT_ID, APPOINTMENT_ID));
    }

    @Test
    void shouldHideAppointmentOfAnotherPatient() {
        existingAppointment(AppointmentStatus.PENDING);
        BookingService service = serviceAt(CUTOFF);

        assertThrows(ResourceNotFoundException.class, () -> service.cancel(OTHER_PATIENT_ID, APPOINTMENT_ID));
    }

    private BookingService serviceAt(LocalDateTime now) {
        Clock clock = Clock.fixed(now.atZone(CLINIC_ZONE).toInstant(), CLINIC_ZONE);
        return new BookingServiceImpl(patientRepo, doctorRepo, appointmentRepo, slotService, List.of(),
                entityManager, new AppProperties(), clock);
    }

    private Appointment existingAppointment(AppointmentStatus status) {
        Doctor doctor = new Doctor();
        doctor.setUser(new User());
        doctor.setSpecialization(new Specialization());
        Patient patient = new Patient();
        patient.setId(PATIENT_ID);
        patient.setUser(new User());

        Appointment appointment = new Appointment();
        appointment.setId(APPOINTMENT_ID);
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentDate(STARTS_AT.toLocalDate());
        appointment.setStartTime(STARTS_AT.toLocalTime());
        appointment.setEndTime(STARTS_AT.toLocalTime().plusMinutes(30));
        appointment.setStatus(status);
        when(appointmentRepo.findById(APPOINTMENT_ID)).thenReturn(Optional.of(appointment));
        return appointment;
    }
}
