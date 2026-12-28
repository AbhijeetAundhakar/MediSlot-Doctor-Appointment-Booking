package com.medislot.service.doctor;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.doctor.RejectRequest;

public interface DoctorDecisionService {
    AppointmentResponse approve(Long doctorId, Long appointmentId);
    AppointmentResponse reject(Long doctorId, Long appointmentId, RejectRequest req);
}
