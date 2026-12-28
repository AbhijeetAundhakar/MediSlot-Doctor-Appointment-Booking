package com.medislot.service.patient;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Pageable;

public interface PatientAppointmentQueryService {
    PageResponse<AppointmentResponse> list(Long patientId, AppointmentStatus status, Pageable pageable);
}
