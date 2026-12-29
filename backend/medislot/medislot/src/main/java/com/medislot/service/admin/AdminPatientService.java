package com.medislot.service.admin;

import com.medislot.dto.admin.PatientResponse;
import com.medislot.dto.common.PageResponse;
import org.springframework.data.domain.Pageable;

public interface AdminPatientService {
    PageResponse<PatientResponse> list(String q, Pageable pageable);
}
