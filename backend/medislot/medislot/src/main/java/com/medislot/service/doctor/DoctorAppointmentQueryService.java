package com.medislot.service.doctor;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface DoctorAppointmentQueryService {
    PageResponse<AppointmentResponse> list(Long doctorId, AppointmentStatus status, Pageable pageable);

    /** Upcoming starts tomorrow, so today's appointments are only in {@link #listToday}. */
    PageResponse<AppointmentResponse> listUpcoming(Long doctorId, AppointmentStatus status, Pageable pageable);

    List<AppointmentResponse> listToday(Long doctorId);
}
