package com.medislot.service.admin;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.admin.UpdateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;
import com.medislot.dto.common.PageResponse;
import org.springframework.data.domain.Pageable;

public interface AdminDoctorService {
    DoctorResponse create(CreateDoctorRequest req);

    DoctorResponse update(Long doctorId, UpdateDoctorRequest req);

    /** An inactive doctor cannot log in and is hidden from patients. Existing appointments are kept. */
    void setActive(Long doctorId, boolean active);

    DoctorResponse getById(Long doctorId);

    PageResponse<DoctorResponse> list(String q, Pageable pageable);
}
