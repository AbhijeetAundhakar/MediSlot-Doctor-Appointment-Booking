package com.medislot.service.patient.impl;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.mapper.common.AppointmentMapper;
import com.medislot.repository.patient.PatientAppointmentReadRepository;
import com.medislot.service.patient.PatientAppointmentQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PatientAppointmentQueryServiceImpl implements PatientAppointmentQueryService {

    private final PatientAppointmentReadRepository appointmentReadRepo;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> list(Long patientId, AppointmentStatus status, Pageable pageable) {
        Page<Appointment> page = appointmentReadRepo.findOwnPage(patientId, status, pageable);
        return PageResponse.from(page, page.getContent().stream().map(AppointmentMapper::toResponse).toList());
    }
}
