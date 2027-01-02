package com.medislot.service.common;

import com.medislot.dto.common.SlotResponse;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface SlotService {

    List<SlotResponse> getSlots(Long doctorId, LocalDate date);

    /**
     * Returns the end time of the slot that starts at {@code startTime},
     * or throws BusinessRuleException when no weekly timing offers that slot.
     */
    LocalTime getSlotEndTime(Long doctorId, LocalDate date, LocalTime startTime);
}
