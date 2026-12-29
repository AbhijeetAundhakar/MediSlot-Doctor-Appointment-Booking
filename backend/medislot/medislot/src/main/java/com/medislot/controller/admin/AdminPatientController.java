package com.medislot.controller.admin;

import com.medislot.dto.admin.PatientResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.service.admin.AdminPatientService;
import com.medislot.util.PageRequests;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/patients")
@RequiredArgsConstructor
public class AdminPatientController {

    private final AdminPatientService patientService;

    @GetMapping
    public PageResponse<PatientResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return patientService.list(q, PageRequests.sortedById(page, size));
    }
}
