package com.medislot.controller.admin;

import com.medislot.dto.admin.AvailabilityRequest;
import com.medislot.dto.admin.AvailabilityResponse;
import com.medislot.service.admin.AdminAvailabilityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class AdminAvailabilityController {

    private final AdminAvailabilityService adminAvailabilityService;

    @GetMapping("/api/admin/doctors/{doctorId}/availability")
    public List<AvailabilityResponse> list(@PathVariable Long doctorId) {
        return adminAvailabilityService.list(doctorId);
    }

    @PostMapping("/api/admin/doctors/{doctorId}/availability")
    public ResponseEntity<AvailabilityResponse> create(@PathVariable Long doctorId,
                                                       @Valid @RequestBody AvailabilityRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminAvailabilityService.create(doctorId, req));
    }

    @PutMapping("/api/admin/availability/{id}")
    public AvailabilityResponse update(@PathVariable Long id, @Valid @RequestBody AvailabilityRequest req) {
        return adminAvailabilityService.update(id, req);
    }

    @DeleteMapping("/api/admin/availability/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        adminAvailabilityService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
