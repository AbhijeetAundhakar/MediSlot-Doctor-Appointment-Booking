package com.medislot.service.doctor;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.service.common.AvailabilityService;
import com.medislot.service.doctor.impl.DoctorAvailabilityServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DoctorAvailabilityServiceTest {

    private static final Long DOCTOR_ID = 1L;
    private static final Long TIMING_ID = 4L;

    @Mock private AvailabilityService sharedAvailabilityService;
    @Mock private DoctorAvailabilityRepository availabilityRepo;
    @InjectMocks private DoctorAvailabilityServiceImpl availabilityService;

    @ParameterizedTest
    @ValueSource(strings = {"10:00", "10:30"})
    void shouldCreateTimingStartingOnHalfHour(String start) {
        AvailabilityRequest req = mondayFrom(start);

        availabilityService.create(DOCTOR_ID, req);

        verify(sharedAvailabilityService).create(DOCTOR_ID, req);
    }

    @Test
    void shouldRefuseCreateWhenStartIsNotOnHalfHour() {
        assertThrows(BusinessRuleException.class,
                () -> availabilityService.create(DOCTOR_ID, mondayFrom("10:15")));

        verifyNoInteractions(sharedAvailabilityService);
    }

    @Test
    void shouldRefuseUpdateWhenStartIsNotOnHalfHour() {
        ownsTiming(true);

        assertThrows(BusinessRuleException.class,
                () -> availabilityService.update(DOCTOR_ID, TIMING_ID, mondayFrom("10:15")));

        verifyNoInteractions(sharedAvailabilityService);
    }

    @Test
    void shouldUpdateAndDeleteOwnTiming() {
        ownsTiming(true);
        AvailabilityRequest req = mondayFrom("10:00");

        availabilityService.update(DOCTOR_ID, TIMING_ID, req);
        availabilityService.delete(DOCTOR_ID, TIMING_ID);

        verify(sharedAvailabilityService).update(TIMING_ID, req);
        verify(sharedAvailabilityService).delete(TIMING_ID);
    }

    @Test
    void shouldNotFindTimingOfAnotherDoctor() {
        ownsTiming(false);

        assertThrows(ResourceNotFoundException.class,
                () -> availabilityService.update(DOCTOR_ID, TIMING_ID, mondayFrom("10:00")));
        assertThrows(ResourceNotFoundException.class,
                () -> availabilityService.delete(DOCTOR_ID, TIMING_ID));

        verifyNoInteractions(sharedAvailabilityService);
    }

    private void ownsTiming(boolean owned) {
        when(availabilityRepo.existsByIdAndDoctorId(TIMING_ID, DOCTOR_ID)).thenReturn(owned);
    }

    private AvailabilityRequest mondayFrom(String start) {
        AvailabilityRequest req = new AvailabilityRequest();
        req.setDayOfWeek(1);
        req.setStartTime(start);
        req.setEndTime("13:00");
        return req;
    }
}
