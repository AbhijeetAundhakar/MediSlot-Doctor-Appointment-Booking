package com.medislot.service.patient;

import com.medislot.repository.patient.PatientAppointmentReadRepository;
import com.medislot.service.patient.impl.PatientAppointmentQueryServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PatientAppointmentQueryServiceTest {

    private static final Long PATIENT_ID = 7L;
    // 20:00 UTC on the 9th is already 01:30 on the 10th in the clinic's time zone.
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-01-09T20:00:00Z"), ZoneId.of("Asia/Kolkata"));
    private static final LocalDate CLINIC_TODAY = LocalDate.of(2026, 1, 10);
    private static final LocalTime CLINIC_TIME = LocalTime.of(1, 30);

    @Mock private PatientAppointmentReadRepository appointmentReadRepo;

    @Test
    void shouldListUpcomingFromTheCurrentClinicTime() {
        Pageable firstFive = PageRequest.of(0, 5);
        when(appointmentReadRepo.findOwnActivePageFrom(PATIENT_ID, null, CLINIC_TODAY, CLINIC_TIME, firstFive))
                .thenReturn(Page.empty(firstFive));

        new PatientAppointmentQueryServiceImpl(appointmentReadRepo, CLOCK).listUpcoming(PATIENT_ID, null, firstFive);

        verify(appointmentReadRepo).findOwnActivePageFrom(PATIENT_ID, null, CLINIC_TODAY, CLINIC_TIME, firstFive);
    }
}
