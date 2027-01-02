package com.medislot.controller.doctor;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.dto.common.AvailabilityResponse;
import com.medislot.security.AuthUser;
import com.medislot.service.doctor.DoctorAvailabilityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/doctor/availability")
@RequiredArgsConstructor
public class DoctorAvailabilityController {

    private final DoctorAvailabilityService availabilityService;

    @GetMapping
    public List<AvailabilityResponse> list(@AuthenticationPrincipal AuthUser me) {
        return availabilityService.list(me.getProfileId());
    }

    @PostMapping
    public ResponseEntity<AvailabilityResponse> create(@AuthenticationPrincipal AuthUser me,
                                                       @Valid @RequestBody AvailabilityRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(availabilityService.create(me.getProfileId(), req));
    }

    @PutMapping("/{id}")
    public AvailabilityResponse update(@AuthenticationPrincipal AuthUser me, @PathVariable Long id,
                                       @Valid @RequestBody AvailabilityRequest req) {
        return availabilityService.update(me.getProfileId(), id, req);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal AuthUser me, @PathVariable Long id) {
        availabilityService.delete(me.getProfileId(), id);
        return ResponseEntity.noContent().build();
    }
}
