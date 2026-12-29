package com.medislot.controller.admin;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.service.admin.AdminAppointmentQueryService;
import com.medislot.util.PageRequests;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/appointments")
@RequiredArgsConstructor
public class AdminAppointmentController {

    private final AdminAppointmentQueryService appointmentQueryService;

    @GetMapping
    public PageResponse<AppointmentResponse> list(
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return appointmentQueryService.list(status, doctorId, date, PageRequests.latestAppointmentFirst(page, size));
    }
}
