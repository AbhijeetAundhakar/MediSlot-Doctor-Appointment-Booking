package com.medislot.controller.admin;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.admin.StatusRequest;
import com.medislot.dto.admin.UpdateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.service.admin.AdminDoctorService;
import com.medislot.util.PageRequests;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/doctors")
@RequiredArgsConstructor
public class AdminDoctorController {

    private final AdminDoctorService adminDoctorService;

    @PostMapping
    public ResponseEntity<DoctorResponse> create(@Valid @RequestBody CreateDoctorRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminDoctorService.create(req));
    }

    @GetMapping
    public PageResponse<DoctorResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return adminDoctorService.list(q, PageRequests.sortedById(page, size));
    }

    @GetMapping("/{id}")
    public DoctorResponse getById(@PathVariable Long id) {
        return adminDoctorService.getById(id);
    }

    @PutMapping("/{id}")
    public DoctorResponse update(@PathVariable Long id, @Valid @RequestBody UpdateDoctorRequest req) {
        return adminDoctorService.update(id, req);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Void> setStatus(@PathVariable Long id, @Valid @RequestBody StatusRequest req) {
        adminDoctorService.setActive(id, req.getActive());
        return ResponseEntity.noContent().build();
    }
}
