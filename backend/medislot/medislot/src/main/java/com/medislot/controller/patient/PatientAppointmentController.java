package com.medislot.controller.patient;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.patient.CreateAppointmentRequest;
import com.medislot.security.AuthUser;
import com.medislot.service.patient.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patient/appointments")
@RequiredArgsConstructor
public class PatientAppointmentController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<AppointmentResponse> create(@AuthenticationPrincipal AuthUser me,
                                                      @Valid @RequestBody CreateAppointmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(me.getProfileId(), req));
    }
}
