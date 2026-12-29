package com.medislot.service.doctor;

import com.medislot.dto.doctor.DoctorDashboardResponse;

public interface DoctorDashboardService {
    DoctorDashboardResponse getCounts(Long doctorId);
}
