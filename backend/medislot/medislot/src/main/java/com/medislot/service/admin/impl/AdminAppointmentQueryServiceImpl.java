package com.medislot.service.admin.impl;

import com.medislot.dto.common.AppointmentResponse;
import com.medislot.dto.common.PageResponse;
import com.medislot.entity.Appointment;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.mapper.common.AppointmentMapper;
import com.medislot.repository.admin.AdminAppointmentReadRepository;
import com.medislot.service.admin.AdminAppointmentQueryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AdminAppointmentQueryServiceImpl implements AdminAppointmentQueryService {

    private final AdminAppointmentReadRepository appointmentReadRepo;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> list(AppointmentStatus status, Long doctorId, LocalDate date,
                                                  Pageable pageable) {
        Page<Appointment> page = appointmentReadRepo.findPage(status, doctorId, date, pageable);
        return PageResponse.from(page, page.getContent().stream().map(AppointmentMapper::toResponse).toList());
    }
}
