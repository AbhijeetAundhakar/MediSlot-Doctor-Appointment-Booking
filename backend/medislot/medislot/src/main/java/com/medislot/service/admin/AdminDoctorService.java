package com.medislot.service.admin;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import org.springframework.data.domain.Pageable;

public interface AdminDoctorService {
    DoctorResponse create(CreateDoctorRequest req);

    PageResponse<DoctorResponse> list(String q, Pageable pageable);
}
