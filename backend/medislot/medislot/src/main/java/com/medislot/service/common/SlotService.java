package com.medislot.service.common;

import com.medislot.dto.common.SlotResponse;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface SlotService {

    List<SlotResponse> getSlots(Long doctorId, LocalDate date);

    LocalTime requireValidSlot(Long doctorId, LocalDate date, LocalTime startTime);
}
