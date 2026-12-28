package com.medislot.service.doctor.impl;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.mapper.common.AppointmentMapper;
import com.medislot.repository.doctor.DoctorAppointmentReadRepository;
import com.medislot.service.doctor.DoctorAppointmentQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DoctorAppointmentQueryServiceImpl implements DoctorAppointmentQueryService {

    private final DoctorAppointmentReadRepository appointmentReadRepo;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> list(Long doctorId, AppointmentStatus status, Pageable pageable) {
        Page<Appointment> page = appointmentReadRepo.findOwnPage(doctorId, status, pageable);
        return PageResponse.from(page, page.getContent().stream().map(AppointmentMapper::toResponse).toList());
    }
}
