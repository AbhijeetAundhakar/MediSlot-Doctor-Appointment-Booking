package com.medislot.service.common;

import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import org.springframework.data.domain.Pageable;

public interface DoctorQueryService {
    PageResponse<DoctorResponse> listActive(Long specializationId, Pageable pageable);

    DoctorResponse getActiveById(Long id);
}
