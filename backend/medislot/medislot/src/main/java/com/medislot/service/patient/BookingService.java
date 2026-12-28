package com.medislot.service.patient;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.patient.CreateAppointmentRequest;

public interface BookingService {
    AppointmentResponse create(Long patientId, CreateAppointmentRequest req);
    AppointmentResponse cancel(Long patientId, Long appointmentId);
}
