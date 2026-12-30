package com.medislot.service.common;

import com.medislot.dto.common.AvailabilityRequest;
import com.medislot.dto.common.AvailabilityResponse;

import java.util.List;

/** One weekly schedule per doctor, edited by the admin and by the doctor. The latest saved change wins. */
public interface AvailabilityService {

    List<AvailabilityResponse> list(Long doctorId);

    AvailabilityResponse create(Long doctorId, AvailabilityRequest req);

    AvailabilityResponse update(Long availabilityId, AvailabilityRequest req);

    void delete(Long availabilityId);
}
