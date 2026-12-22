package com.medislot.controller.common;

import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.dto.common.SlotDayResponse;
import com.medislot.service.common.DoctorQueryService;
import com.medislot.service.common.SlotService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorDirectoryController {

    private final DoctorQueryService doctorQueryService;
    private final SlotService slotService;

    @GetMapping
    public PageResponse<DoctorResponse> list(
            @RequestParam(required = false) Long specializationId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        int safePage = Math.max(page, 0);
        int safeSize = size < 1 ? 10 : Math.min(size, 50);
        return doctorQueryService.listActive(
                specializationId,
                PageRequest.of(safePage, safeSize, Sort.by("id").ascending()));
    }

    @GetMapping("/{id}")
    public DoctorResponse getById(@PathVariable Long id) {
        return doctorQueryService.getActiveById(id);
    }

    @GetMapping("/{id}/slots")
    public SlotDayResponse slots(
            @PathVariable Long id,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return new SlotDayResponse(id, date.toString(), slotService.getSlots(id, date));
    }
}
