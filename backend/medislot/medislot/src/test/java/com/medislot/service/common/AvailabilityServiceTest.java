package com.medislot.service.common;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.dto.common.AvailabilityResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.DoctorAvailability;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.common.impl.AvailabilityServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InOrder;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AvailabilityServiceTest {

    private static final Long DOCTOR_ID = 1L;
    private static final Long TIMING_ID = 4L;
    private static final Short TUESDAY = 2;
    private static final LocalTime TWO_PM = LocalTime.of(14, 0);
    private static final LocalTime FIVE_PM = LocalTime.of(17, 0);

    @Mock private DoctorRepository doctorRepo;
    @Mock private DoctorAvailabilityRepository availabilityRepo;
    @InjectMocks private AvailabilityServiceImpl availabilityService;

    @Test
    void shouldUpdateTimingAndIgnoreItselfInTheOverlapCheck() {
        existingTiming();
        when(availabilityRepo.countOverlaps(DOCTOR_ID, TUESDAY, TWO_PM, FIVE_PM, TIMING_ID)).thenReturn(0L);

        AvailabilityResponse response = availabilityService.update(TIMING_ID, tuesday("14:00", "17:00"));

        assertEquals(2, response.getDayOfWeek());
        assertEquals("14:00", response.getStartTime());
        assertEquals("17:00", response.getEndTime());
    }

    @Test
    void shouldRefuseOverlapWithAnotherTiming() {
        DoctorAvailability timing = existingTiming();
        when(availabilityRepo.countOverlaps(DOCTOR_ID, TUESDAY, TWO_PM, FIVE_PM, TIMING_ID)).thenReturn(1L);

        assertThrows(BusinessRuleException.class,
                () -> availabilityService.update(TIMING_ID, tuesday("14:00", "17:00")));
        assertNull(timing.getStartTime(), "a refused change must not touch the saved timing");
    }

    @Test
    void shouldLockTheDoctorBeforeCheckingOverlapOfANewTiming() {
        when(doctorRepo.findByIdForUpdate(DOCTOR_ID)).thenReturn(Optional.of(doctor()));
        when(availabilityRepo.countOverlaps(DOCTOR_ID, TUESDAY, TWO_PM, FIVE_PM, null)).thenReturn(1L);

        assertThrows(BusinessRuleException.class,
                () -> availabilityService.create(DOCTOR_ID, tuesday("14:00", "17:00")));

        InOrder order = inOrder(doctorRepo, availabilityRepo);
        order.verify(doctorRepo).findByIdForUpdate(DOCTOR_ID);
        order.verify(availabilityRepo).countOverlaps(DOCTOR_ID, TUESDAY, TWO_PM, FIVE_PM, null);
        verify(availabilityRepo, never()).save(any());
    }

    @ParameterizedTest
    @CsvSource({"14:00, 14:00", "17:00, 14:00", "14:00, 14:45"})
    void shouldRefuseInvalidWindow(String start, String end) {
        existingTiming();

        assertThrows(BusinessRuleException.class, () -> availabilityService.update(TIMING_ID, tuesday(start, end)));
    }

    @Test
    void shouldFailForUnknownTiming() {
        when(availabilityRepo.findById(TIMING_ID)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> availabilityService.update(TIMING_ID, tuesday("14:00", "17:00")));
    }

    private DoctorAvailability existingTiming() {
        Doctor doctor = doctor();
        DoctorAvailability timing = new DoctorAvailability();
        timing.setId(TIMING_ID);
        timing.setDoctor(doctor);
        when(availabilityRepo.findById(TIMING_ID)).thenReturn(Optional.of(timing));
        when(doctorRepo.findByIdForUpdate(DOCTOR_ID)).thenReturn(Optional.of(doctor));
        return timing;
    }

    private Doctor doctor() {
        Doctor doctor = new Doctor();
        doctor.setId(DOCTOR_ID);
        return doctor;
    }

    private AvailabilityRequest tuesday(String start, String end) {
        AvailabilityRequest req = new AvailabilityRequest();
        req.setDayOfWeek(TUESDAY.intValue());
        req.setStartTime(start);
        req.setEndTime(end);
        return req;
    }
}
