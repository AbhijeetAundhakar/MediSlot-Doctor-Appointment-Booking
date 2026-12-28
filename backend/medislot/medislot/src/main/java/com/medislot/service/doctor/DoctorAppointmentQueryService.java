package com.medislot.service.doctor;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Pageable;

public interface DoctorAppointmentQueryService {
    PageResponse<AppointmentResponse> list(Long doctorId, AppointmentStatus status, Pageable pageable);
}
