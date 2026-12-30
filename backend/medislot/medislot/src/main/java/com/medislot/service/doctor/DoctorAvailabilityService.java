package com.medislot.service.doctor;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.dto.common.AvailabilityResponse;

import java.util.List;

public interface DoctorAvailabilityService {

    List<AvailabilityResponse> list(Long doctorId);

    AvailabilityResponse create(Long doctorId, AvailabilityRequest req);

    AvailabilityResponse update(Long doctorId, Long availabilityId, AvailabilityRequest req);

    void delete(Long doctorId, Long availabilityId);
}
