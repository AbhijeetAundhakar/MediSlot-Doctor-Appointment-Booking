package com.medislot.service.admin;

import com.medislot.dto.admin.CreateDoctorRequest;
import com.medislot.dto.common.DoctorResponse;

public interface AdminDoctorService {
    DoctorResponse create(CreateDoctorRequest req);
}
