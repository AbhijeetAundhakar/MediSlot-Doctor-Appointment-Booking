package com.medislot.service.doctor;

import com.medislot.dto.doctor.DoctorDashboardResponse;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.repository.doctor.DoctorAppointmentReadRepository;
import com.medislot.service.doctor.impl.DoctorDashboardServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorDashboardServiceTest {

    private static final Long DOCTOR_ID = 1L;
    // 20:00 UTC on the 9th is already the 10th in the clinic's time zone.
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-01-09T20:00:00Z"), ZoneId.of("Asia/Kolkata"));
    private static final LocalDate CLINIC_TODAY = LocalDate.of(2026, 1, 10);

    @Mock private DoctorAppointmentReadRepository appointmentReadRepo;

    @Test
    void shouldCountPendingTodayAndUpcomingByClinicDate() {
        when(appointmentReadRepo.countByDoctorIdAndStatus(DOCTOR_ID, AppointmentStatus.PENDING)).thenReturn(4L);
        when(appointmentReadRepo.countByDoctorIdAndStatusAndAppointmentDate(
                DOCTOR_ID, AppointmentStatus.CONFIRMED, CLINIC_TODAY)).thenReturn(2L);
        when(appointmentReadRepo.countByDoctorIdAndStatusAndAppointmentDateAfter(
                DOCTOR_ID, AppointmentStatus.CONFIRMED, CLINIC_TODAY)).thenReturn(7L);

        DoctorDashboardResponse counts = new DoctorDashboardServiceImpl(appointmentReadRepo, CLOCK).getCounts(DOCTOR_ID);

        assertEquals(4, counts.getPendingRequests());
        assertEquals(2, counts.getTodayAppointments());
        assertEquals(7, counts.getUpcomingAppointments());
    }
}
