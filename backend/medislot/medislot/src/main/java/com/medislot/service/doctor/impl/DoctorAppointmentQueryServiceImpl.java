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

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DoctorAppointmentQueryServiceImpl implements DoctorAppointmentQueryService {

    private final DoctorAppointmentReadRepository appointmentReadRepo;
    private final Clock clock;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> list(Long doctorId, AppointmentStatus status, Pageable pageable) {
        return toPageResponse(appointmentReadRepo.findOwnPage(doctorId, status, pageable));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AppointmentResponse> listUpcoming(Long doctorId, AppointmentStatus status, Pageable pageable) {
        return toPageResponse(appointmentReadRepo.findOwnPageAfter(doctorId, status, LocalDate.now(clock), pageable));
    }

    @Override
    @Transactional(readOnly = true)
    public List<AppointmentResponse> listToday(Long doctorId) {
        return toResponses(appointmentReadRepo.findOwnByDate(
                doctorId, AppointmentStatus.CONFIRMED, LocalDate.now(clock)));
    }

    private PageResponse<AppointmentResponse> toPageResponse(Page<Appointment> page) {
        return PageResponse.from(page, toResponses(page.getContent()));
    }

    private List<AppointmentResponse> toResponses(List<Appointment> appointments) {
        return appointments.stream().map(AppointmentMapper::toResponse).toList();
    }
}
