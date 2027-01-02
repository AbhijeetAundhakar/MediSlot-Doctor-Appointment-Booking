package com.medislot.service.common.impl;

import com.medislot.dto.common.SlotResponse;
import com.medislot.entity.DoctorAvailability;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.entity.enums.SlotStatus;
import com.medislot.exception.BusinessRuleException;
import com.medislot.exception.ResourceNotFoundException;
import com.medislot.repository.common.AppointmentRepository;
import com.medislot.repository.common.DoctorAvailabilityRepository;
import com.medislot.repository.common.DoctorRepository;
import com.medislot.service.common.SlotService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static com.medislot.util.TimeFormats.HOUR_MINUTE;

@Service
@RequiredArgsConstructor
public class SlotServiceImpl implements SlotService {

    private final DoctorRepository doctorRepo;
    private final DoctorAvailabilityRepository availabilityRepo;
    private final AppointmentRepository appointmentRepo;
    private final Clock clock;

    @Override
    @Transactional(readOnly = true)
    public List<SlotResponse> getSlots(Long doctorId, LocalDate date) {
        requireActiveDoctor(doctorId);
        Set<LocalTime> bookedTimes = findBookedStartTimes(doctorId, date);
        LocalDateTime now = LocalDateTime.now(clock);

        List<SlotResponse> slots = new ArrayList<>();
        for (DoctorAvailability window : findTimingsForDay(doctorId, date)) {
            for (LocalTime start : slotStartTimes(window)) {
                if (LocalDateTime.of(date, start).isBefore(now)) {
                    continue;
                }
                slots.add(toSlotResponse(start, window.getSlotMinutes(), bookedTimes));
            }
        }
        return slots;
    }

    @Override
    @Transactional(readOnly = true)
    public LocalTime getSlotEndTime(Long doctorId, LocalDate date, LocalTime startTime) {
        return findTimingsForDay(doctorId, date).stream()
                .filter(window -> slotStartTimes(window).contains(startTime))
                .findFirst()
                .map(window -> startTime.plusMinutes(window.getSlotMinutes()))
                .orElseThrow(() -> new BusinessRuleException("This slot is not available"));
    }

    private void requireActiveDoctor(Long doctorId) {
        doctorRepo.findActiveById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }

    private List<DoctorAvailability> findTimingsForDay(Long doctorId, LocalDate date) {
        short dayOfWeek = (short) date.getDayOfWeek().getValue();
        return availabilityRepo.findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTime(doctorId, dayOfWeek);
    }

    private Set<LocalTime> findBookedStartTimes(Long doctorId, LocalDate date) {
        return new HashSet<>(appointmentRepo.findStartTimes(doctorId, date, AppointmentStatus.CONFIRMED));
    }

    /** Start times of every full slot that fits inside the weekly timing window. */
    private List<LocalTime> slotStartTimes(DoctorAvailability window) {
        int step = window.getSlotMinutes();
        int lastStart = toMinuteOfDay(window.getEndTime()) - step;
        List<LocalTime> starts = new ArrayList<>();
        for (int minute = toMinuteOfDay(window.getStartTime()); minute <= lastStart; minute += step) {
            starts.add(LocalTime.ofSecondOfDay(minute * 60L));
        }
        return starts;
    }

    private SlotResponse toSlotResponse(LocalTime start, int slotMinutes, Set<LocalTime> bookedTimes) {
        SlotStatus status = bookedTimes.contains(start) ? SlotStatus.BOOKED : SlotStatus.AVAILABLE;
        return new SlotResponse(
                start.format(HOUR_MINUTE),
                start.plusMinutes(slotMinutes).format(HOUR_MINUTE),
                status.name());
    }

    private static int toMinuteOfDay(LocalTime time) {
        return time.toSecondOfDay() / 60;
    }
}
