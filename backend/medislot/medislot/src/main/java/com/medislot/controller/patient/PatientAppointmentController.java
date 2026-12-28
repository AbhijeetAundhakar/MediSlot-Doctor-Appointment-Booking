package com.medislot.controller.patient;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.dto.patient.CreateAppointmentRequest;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.security.AuthUser;
import com.medislot.service.patient.BookingService;
import com.medislot.service.patient.PatientAppointmentQueryService;
import com.medislot.util.PageRequests;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patient/appointments")
@RequiredArgsConstructor
public class PatientAppointmentController {

    private final BookingService bookingService;
    private final PatientAppointmentQueryService appointmentQueryService;

    @PostMapping
    public ResponseEntity<AppointmentResponse> create(@AuthenticationPrincipal AuthUser me,
                                                      @Valid @RequestBody CreateAppointmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(me.getProfileId(), req));
    }

    @GetMapping
    public PageResponse<AppointmentResponse> list(
            @AuthenticationPrincipal AuthUser me,
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(defaultValue = "false") boolean upcoming,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return upcoming
                ? appointmentQueryService.listUpcoming(
                        me.getProfileId(), status, PageRequests.earliestAppointmentFirst(page, size))
                : appointmentQueryService.list(
                        me.getProfileId(), status, PageRequests.latestAppointmentFirst(page, size));
    }

    @PatchMapping("/{id}/cancel")
    public AppointmentResponse cancel(@AuthenticationPrincipal AuthUser me, @PathVariable Long id) {
        return bookingService.cancel(me.getProfileId(), id);
    }
}
