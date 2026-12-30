package com.medislot.service.doctor.impl;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.dto.common.AvailabilityResponse;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.service.common.AvailabilityService;
import com.medislot.service.doctor.DoctorAvailabilityService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.List;

import static com.medislot.util.TimeFormats.HOUR_MINUTE;

@Service
@RequiredArgsConstructor
public class DoctorAvailabilityServiceImpl implements DoctorAvailabilityService {

    private static final int START_STEP_MINUTES = 30;

    private final AvailabilityService availabilityService;
    private final DoctorAvailabilityRepository availabilityRepo;

    @Override
    @Transactional(readOnly = true)
    public List<AvailabilityResponse> list(Long doctorId) {
        return availabilityService.list(doctorId);
    }

    @Override
    @Transactional
    public AvailabilityResponse create(Long doctorId, AvailabilityRequest req) {
        ensureStartsOnHalfHour(req);
        return availabilityService.create(doctorId, req);
    }

    @Override
    @Transactional
    public AvailabilityResponse update(Long doctorId, Long availabilityId, AvailabilityRequest req) {
        ensureOwnTiming(doctorId, availabilityId);
        ensureStartsOnHalfHour(req);
        return availabilityService.update(availabilityId, req);
    }

    @Override
    @Transactional
    public void delete(Long doctorId, Long availabilityId) {
        ensureOwnTiming(doctorId, availabilityId);
        availabilityService.delete(availabilityId);
    }

    /** Another doctor's timing gives the same 404 as a missing one, so its existence is not revealed. */
    private void ensureOwnTiming(Long doctorId, Long availabilityId) {
        if (!availabilityRepo.existsByIdAndDoctorId(availabilityId, doctorId)) {
            throw new ResourceNotFoundException("Timing not found");
        }
    }

    /** A start such as 10:15 would create slots that overlap appointments booked at 10:00. */
    private void ensureStartsOnHalfHour(AvailabilityRequest req) {
        LocalTime startTime = LocalTime.parse(req.getStartTime(), HOUR_MINUTE);
        if (startTime.getMinute() % START_STEP_MINUTES != 0) {
            throw new BusinessRuleException("Start time must be on the hour or half past");
        }
    }
}
