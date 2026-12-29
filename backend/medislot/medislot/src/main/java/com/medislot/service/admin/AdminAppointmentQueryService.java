package com.medislot.service.admin;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.enums.AppointmentStatus;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface AdminAppointmentQueryService {

    /** Every filter is optional: null means "do not filter by this". */
    PageResponse<AppointmentResponse> list(AppointmentStatus status, Long doctorId, LocalDate date, Pageable pageable);
}
