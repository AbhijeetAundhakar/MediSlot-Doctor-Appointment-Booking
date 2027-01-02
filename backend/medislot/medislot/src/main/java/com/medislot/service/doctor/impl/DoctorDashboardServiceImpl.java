package com.medislot.service.doctor.impl;

import com.medislot.dto.doctor.DoctorDashboardResponse;
import com.medislot.repository.doctor.DoctorAppointmentReadRepository;
import com.medislot.service.doctor.DoctorDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;

import static com.medislot.entity.enums.AppointmentStatus.CONFIRMED;
import static com.medislot.entity.enums.AppointmentStatus.PENDING;

@Service
@RequiredArgsConstructor
public class DoctorDashboardServiceImpl implements DoctorDashboardService {

    private final DoctorAppointmentReadRepository appointmentReadRepo;
    private final Clock clock;

    @Override
    @Transactional(readOnly = true)
    public DoctorDashboardResponse getCounts(Long doctorId) {
        LocalDate today = LocalDate.now(clock);
        DoctorDashboardResponse counts = new DoctorDashboardResponse();
        counts.setPendingRequests(appointmentReadRepo.countByDoctorIdAndStatus(doctorId, PENDING));
        counts.setTodayAppointments(
                appointmentReadRepo.countByDoctorIdAndStatusAndAppointmentDate(doctorId, CONFIRMED, today));
        counts.setUpcomingAppointments(
                appointmentReadRepo.countByDoctorIdAndStatusAndAppointmentDateAfter(doctorId, CONFIRMED, today));
        return counts;
    }
}
