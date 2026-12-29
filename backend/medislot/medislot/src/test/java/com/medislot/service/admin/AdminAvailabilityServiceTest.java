package com.medislot.service.admin;

import com.medislot.dto.admin.AvailabilityRequest;
import com.medislot.dto.admin.AvailabilityResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.DoctorAvailability;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.admin.impl.AdminAvailabilityServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AdminAvailabilityServiceTest {

    private static final Long DOCTOR_ID = 1L;
    private static final Long TIMING_ID = 4L;
    private static final Short TUESDAY = 2;
    private static final LocalTime TWO_PM = LocalTime.of(14, 0);
    private static final LocalTime FIVE_PM = LocalTime.of(17, 0);

    @Mock private DoctorRepository doctorRepo;
    @Mock private DoctorAvailabilityRepository availabilityRepo;
    @InjectMocks private AdminAvailabilityServiceImpl availabilityService;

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
        existingTiming();
        when(availabilityRepo.countOverlaps(DOCTOR_ID, TUESDAY, TWO_PM, FIVE_PM, TIMING_ID)).thenReturn(1L);

        assertThrows(BusinessRuleException.class,
                () -> availabilityService.update(TIMING_ID, tuesday("14:00", "17:00")));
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

    private void existingTiming() {
        Doctor doctor = new Doctor();
        doctor.setId(DOCTOR_ID);
        DoctorAvailability timing = new DoctorAvailability();
        timing.setId(TIMING_ID);
        timing.setDoctor(doctor);
        when(availabilityRepo.findById(TIMING_ID)).thenReturn(Optional.of(timing));
    }

    private AvailabilityRequest tuesday(String start, String end) {
        AvailabilityRequest req = new AvailabilityRequest();
        req.setDayOfWeek(TUESDAY.intValue());
        req.setStartTime(start);
        req.setEndTime(end);
        return req;
    }
}
