package com.medislot.controller.doctor;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.dto.doctor.RejectRequest;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.security.AuthUser;
import com.medislot.service.doctor.DoctorAppointmentQueryService;
import com.medislot.service.doctor.DoctorDecisionService;
import com.medislot.util.PageRequests;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/doctor/appointments")
@RequiredArgsConstructor
public class DoctorAppointmentController {

    private final DoctorAppointmentQueryService appointmentQueryService;
    private final DoctorDecisionService decisionService;

    @GetMapping
    public PageResponse<AppointmentResponse> list(
            @AuthenticationPrincipal AuthUser me,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(defaultValue = "false") boolean upcoming,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequests.earliestAppointmentFirst(page, size);
        return upcoming
                ? appointmentQueryService.listUpcoming(me.getProfileId(), status, pageable)
                : appointmentQueryService.list(me.getProfileId(), status, pageable);
    }

    @GetMapping("/today")
    public List<AppointmentResponse> listToday(@AuthenticationPrincipal AuthUser me) {
        return appointmentQueryService.listToday(me.getProfileId());
    }

    @PatchMapping("/{id}/approve")
    public AppointmentResponse approve(@AuthenticationPrincipal AuthUser me, @PathVariable Long id) {
        return decisionService.approve(me.getProfileId(), id);
    }

    @PatchMapping("/{id}/reject")
    public AppointmentResponse reject(@AuthenticationPrincipal AuthUser me, @PathVariable Long id,
                                      @Valid @RequestBody RejectRequest req) {
        return decisionService.reject(me.getProfileId(), id, req);
    }
}
