package com.medislot.service.doctor;

import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.repository.doctor.DoctorAppointmentReadRepository;
import com.medislot.service.doctor.impl.DoctorAppointmentQueryServiceImpl;
import org.junit.jupiter.api.BeforeEach;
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
import java.time.ZoneId;

import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorAppointmentQueryServiceTest {

    private static final Long DOCTOR_ID = 1L;
    // 20:00 UTC on the 9th is already the 10th in the clinic's time zone.
    private static final Clock CLOCK = Clock.fixed(Instant.parse("2026-01-09T20:00:00Z"), ZoneId.of("Asia/Kolkata"));
    private static final LocalDate CLINIC_TODAY = LocalDate.of(2026, 1, 10);

    @Mock private DoctorAppointmentReadRepository appointmentReadRepo;
    private DoctorAppointmentQueryService queryService;

    @BeforeEach
    void createService() {
        queryService = new DoctorAppointmentQueryServiceImpl(appointmentReadRepo, CLOCK);
    }

    @Test
    void shouldListConfirmedAppointmentsOfTheClinicDate() {
        queryService.listToday(DOCTOR_ID);

        verify(appointmentReadRepo).findOwnByDate(DOCTOR_ID, AppointmentStatus.CONFIRMED, CLINIC_TODAY);
    }

    @Test
    void shouldListUpcomingAfterTheClinicDate() {
        Pageable firstPage = PageRequest.of(0, 10);
        when(appointmentReadRepo.findOwnPageAfter(DOCTOR_ID, AppointmentStatus.CONFIRMED, CLINIC_TODAY, firstPage))
                .thenReturn(Page.empty(firstPage));

        queryService.listUpcoming(DOCTOR_ID, AppointmentStatus.CONFIRMED, firstPage);

        verify(appointmentReadRepo).findOwnPageAfter(DOCTOR_ID, AppointmentStatus.CONFIRMED, CLINIC_TODAY, firstPage);
    }
}
