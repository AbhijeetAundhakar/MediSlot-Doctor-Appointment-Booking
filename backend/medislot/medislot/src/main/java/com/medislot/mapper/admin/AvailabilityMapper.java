package com.medislot.mapper.admin;

import com.medislot.dto.admin.AvailabilityResponse;
import com.medislot.entity.DoctorAvailability;

import java.time.format.DateTimeFormatter;

public class AvailabilityMapper {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private AvailabilityMapper() {
    }

    public static AvailabilityResponse toResponse(DoctorAvailability availability) {
        AvailabilityResponse response = new AvailabilityResponse();
        response.setId(availability.getId());
        response.setDayOfWeek(availability.getDayOfWeek().intValue());
        response.setStartTime(availability.getStartTime().format(TIME));
        response.setEndTime(availability.getEndTime().format(TIME));
        response.setSlotMinutes(availability.getSlotMinutes().intValue());
        return response;
    }
}
