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
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class SlotServiceImpl implements SlotService {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private final DoctorRepository doctorRepo;
    private final DoctorAvailabilityRepository availabilityRepo;
    private final AppointmentRepository appointmentRepo;
    private final Clock clock;

    @Override
    @Transactional(readOnly = true)
    public List<SlotResponse> getSlots(Long doctorId, LocalDate date) {
        requireActiveDoctor(doctorId);
        int dayOfWeek = date.getDayOfWeek().getValue();
        List<DoctorAvailability> windows =
                availabilityRepo.findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTime(doctorId, (short) dayOfWeek);

        Set<LocalTime> booked = new HashSet<>(
                appointmentRepo.findStartTimes(doctorId, date, AppointmentStatus.CONFIRMED));

        LocalDateTime now = LocalDateTime.now(clock);
        List<SlotResponse> slots = new ArrayList<>();

        for (DoctorAvailability window : windows) {
            int step = window.getSlotMinutes();
            int endMin = window.getEndTime().toSecondOfDay() / 60;
            for (int m = window.getStartTime().toSecondOfDay() / 60; m + step <= endMin; m += step) {
                LocalTime start = LocalTime.ofSecondOfDay(m * 60L);
                if (LocalDateTime.of(date, start).isBefore(now)) {
                    continue;
                }
                LocalTime end = start.plusMinutes(step);
                slots.add(new SlotResponse(
                        start.format(TIME),
                        end.format(TIME),
                        booked.contains(start) ? SlotStatus.BOOKED.name() : SlotStatus.AVAILABLE.name()));
            }
        }
        return slots;
    }

    @Override
    @Transactional(readOnly = true)
    public LocalTime requireValidSlot(Long doctorId, LocalDate date, LocalTime startTime) {
        requireActiveDoctor(doctorId);
        int dayOfWeek = date.getDayOfWeek().getValue();
        List<DoctorAvailability> windows =
                availabilityRepo.findByDoctorIdAndDayOfWeekAndActiveTrueOrderByStartTime(doctorId, (short) dayOfWeek);

        int startMin = startTime.toSecondOfDay() / 60;
        for (DoctorAvailability window : windows) {
            int windowStart = window.getStartTime().toSecondOfDay() / 60;
            int windowEnd = window.getEndTime().toSecondOfDay() / 60;
            int step = window.getSlotMinutes();
            if (startMin >= windowStart && startMin + step <= windowEnd && (startMin - windowStart) % step == 0) {
                return startTime.plusMinutes(step);
            }
        }
        throw new BusinessRuleException("This slot is not available");
    }

    private void requireActiveDoctor(Long doctorId) {
        doctorRepo.findActiveById(doctorId)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));
    }
}
