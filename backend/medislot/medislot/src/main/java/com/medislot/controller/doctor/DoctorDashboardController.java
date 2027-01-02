package com.medislot.controller.doctor;

import com.medislot.dto.doctor.DoctorDashboardResponse;
import com.medislot.security.AuthUser;
import com.medislot.service.doctor.DoctorDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/doctor/dashboard")
@RequiredArgsConstructor
public class DoctorDashboardController {

    private final DoctorDashboardService dashboardService;

    @GetMapping
    public DoctorDashboardResponse getCounts(@AuthenticationPrincipal AuthUser me) {
        return dashboardService.getCounts(me.getProfileId());
    }
}
