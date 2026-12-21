package com.medislot.service.admin.impl;

import com.medislot.dto.admin.AvailabilityRequest;
import com.medislot.dto.admin.AvailabilityResponse;
import com.medislot.entity.Doctor;
import com.medislot.entity.DoctorAvailability;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.mapper.admin.AvailabilityMapper;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.admin.AdminAvailabilityService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminAvailabilityServiceImpl implements AdminAvailabilityService {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");
    private static final int DEFAULT_SLOT_MINUTES = 30;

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
        Doctor doctor = requireDoctor(doctorId);
        LocalTime start = LocalTime.parse(req.getStartTime(), TIME);
        LocalTime end = LocalTime.parse(req.getEndTime(), TIME);
        int slotMinutes = req.getSlotMinutes() == null ? DEFAULT_SLOT_MINUTES : req.getSlotMinutes();
        validateWindow(doctorId, req.getDayOfWeek().shortValue(), start, end, slotMinutes, null);

        DoctorAvailability availability = new DoctorAvailability();
        availability.setDoctor(doctor);
        availability.setDayOfWeek(req.getDayOfWeek().shortValue());
        availability.setStartTime(start);
        availability.setEndTime(end);
        availability.setSlotMinutes((short) slotMinutes);
        availability.setActive(true);
        availabilityRepo.save(availability);
        return AvailabilityMapper.toResponse(availability);
    }

    @Override
    @Transactional
    public void delete(Long availabilityId) {
        DoctorAvailability availability = availabilityRepo.findById(availabilityId)
                .orElseThrow(() -> new ResourceNotFoundException("Timing not found"));
        availabilityRepo.delete(availability);
    }

    private Doctor requireDoctor(Long doctorId) {
        return doctorRepo.findById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    private void validateWindow(Long doctorId, Short dayOfWeek, LocalTime start, LocalTime end,
                                int slotMinutes, Long excludeId) {
        if (!end.isAfter(start)) {
            throw new BusinessRuleException("End time must be after start time");
        }
        if (slotMinutes != DEFAULT_SLOT_MINUTES) {
            throw new BusinessRuleException("Slot size must be 30 minutes");
        }
        long minutes = Duration.between(start, end).toMinutes();
        if (minutes % slotMinutes != 0) {
            throw new BusinessRuleException("Timing length must be a multiple of 30 minutes");
        }
        if (availabilityRepo.countOverlaps(doctorId, dayOfWeek, start, end, excludeId) > 0) {
            throw new BusinessRuleException("This timing overlaps an existing window");
        }
    }
}
