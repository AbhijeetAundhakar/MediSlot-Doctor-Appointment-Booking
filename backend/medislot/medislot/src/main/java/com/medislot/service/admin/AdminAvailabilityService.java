package com.medislot.service.admin;

import com.medislot.dto.admin.AvailabilityRequest;
import com.medislot.dto.admin.AvailabilityResponse;

import java.util.List;

public interface AdminAvailabilityService {

    List<AvailabilityResponse> list(Long doctorId);

    AvailabilityResponse create(Long doctorId, AvailabilityRequest req);

    AvailabilityResponse update(Long availabilityId, AvailabilityRequest req);

    void delete(Long availabilityId);
}
