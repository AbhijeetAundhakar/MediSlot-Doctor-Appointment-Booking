package com.medislot.service.common.impl;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.dto.common.AvailabilityResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.DoctorAvailability;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.mapper.common.AvailabilityMapper;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.common.AvailabilityService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalTime;
import java.util.List;

import static com.medislot.util.TimeFormats.HOUR_MINUTE;

@Service
@RequiredArgsConstructor
public class AvailabilityServiceImpl implements AvailabilityService {

    private static final int SLOT_MINUTES = 30;

    private final DoctorRepository doctorRepo;
    private final DoctorAvailabilityRepository availabilityRepo;

    @Override
    @Transactional(readOnly = true)
    public List<AvailabilityResponse> list(Long doctorId) {
        requireDoctor(doctorId);
        return availabilityRepo.findByDoctorIdAndActiveTrueOrderByDayOfWeekAscStartTimeAsc(doctorId)
                .stream()
                .map(AvailabilityMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional
    public AvailabilityResponse create(Long doctorId, AvailabilityRequest req) {
        DoctorAvailability availability = buildTiming(lockDoctor(doctorId), req);
        validateWindow(availability, req.getSlotMinutes());
        availabilityRepo.save(availability);
        return AvailabilityMapper.toResponse(availability);
    }

    /**
     * Existing appointments stay as they are, even when they fall outside the new timing.
     * The saved timing is changed only after validation. Changing it earlier makes the overlap query
     * write it first, and the unique key then fails instead of the overlap rule.
     */
    @Override
    @Transactional
    public AvailabilityResponse update(Long availabilityId, AvailabilityRequest req) {
        DoctorAvailability availability = findTiming(availabilityId);
        DoctorAvailability requested = buildTiming(lockDoctor(availability.getDoctor().getId()), req);
        requested.setId(availabilityId);
        validateWindow(requested, req.getSlotMinutes());
        applyWindow(availability, req);
        return AvailabilityMapper.toResponse(availability);
    }

    @Override
    @Transactional
    public void delete(Long availabilityId) {
        availabilityRepo.delete(findTiming(availabilityId));
    }

    private DoctorAvailability findTiming(Long availabilityId) {
        return availabilityRepo.findById(availabilityId)
                .orElseThrow(() -> new ResourceNotFoundException("Timing not found"));
    }

    private Doctor requireDoctor(Long doctorId) {
        return doctorRepo.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    /** Admin and doctor edit the same schedule, so the doctor row is locked to stop two overlapping saves. */
    private Doctor lockDoctor(Long doctorId) {
        return doctorRepo.findByIdForUpdate(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    private DoctorAvailability buildTiming(Doctor doctor, AvailabilityRequest req) {
        DoctorAvailability availability = new DoctorAvailability();
        availability.setDoctor(doctor);
        availability.setSlotMinutes((short) SLOT_MINUTES);
        applyWindow(availability, req);
        return availability;
    }

    private void applyWindow(DoctorAvailability availability, AvailabilityRequest req) {
        availability.setDayOfWeek(req.getDayOfWeek().shortValue());
        availability.setStartTime(LocalTime.parse(req.getStartTime(), HOUR_MINUTE));
        availability.setEndTime(LocalTime.parse(req.getEndTime(), HOUR_MINUTE));
    }

    /**
     * Checks run in a fixed order so the user sees the most basic problem first.
     * requestedSlotMinutes may be null, which means the default 30-minute slot.
     */
    private void validateWindow(DoctorAvailability window, Integer requestedSlotMinutes) {
        if (!window.getEndTime().isAfter(window.getStartTime())) {
            throw new BusinessRuleException("End time must be after start time");
        }
        if (requestedSlotMinutes != null && requestedSlotMinutes != SLOT_MINUTES) {
            throw new BusinessRuleException("Slot size must be 30 minutes");
        }
        if (Duration.between(window.getStartTime(), window.getEndTime()).toMinutes() % SLOT_MINUTES != 0) {
            throw new BusinessRuleException("Timing length must be a multiple of 30 minutes");
        }
        if (overlapsExistingTiming(window)) {
            throw new BusinessRuleException("This timing overlaps an existing window");
        }
    }

    private boolean overlapsExistingTiming(DoctorAvailability window) {
        return availabilityRepo.countOverlaps(window.getDoctor().getId(), window.getDayOfWeek(),
                window.getStartTime(), window.getEndTime(), window.getId()) > 0;
    }
}
