package com.medislot.mapper.common;

import com.medislot.dto.common.AvailabilityResponse;
import com.medislot.entity.DoctorAvailability;

import static com.medislot.util.TimeFormats.HOUR_MINUTE;

public class AvailabilityMapper {

    private AvailabilityMapper() {
    }

    public static AvailabilityResponse toResponse(DoctorAvailability availability) {
        AvailabilityResponse response = new AvailabilityResponse();
        response.setId(availability.getId());
        response.setDayOfWeek(availability.getDayOfWeek().intValue());
        response.setStartTime(availability.getStartTime().format(HOUR_MINUTE));
        response.setEndTime(availability.getEndTime().format(HOUR_MINUTE));
        response.setSlotMinutes(availability.getSlotMinutes().intValue());
        return response;
    }
}
