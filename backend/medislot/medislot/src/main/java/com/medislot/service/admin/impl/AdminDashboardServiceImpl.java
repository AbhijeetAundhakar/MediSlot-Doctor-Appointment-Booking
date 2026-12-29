package com.medislot.service.admin.impl;

import com.medislot.dto.admin.AdminDashboardResponse;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.repository.admin.AdminAppointmentReadRepository;
import com.medislot.repository.admin.AdminDoctorReadRepository;
import com.medislot.repository.admin.AdminPatientReadRepository;
import com.medislot.service.admin.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final AdminDoctorReadRepository doctorReadRepo;
    private final AdminPatientReadRepository patientReadRepo;
    private final AdminAppointmentReadRepository appointmentReadRepo;

    @Override
    @Transactional(readOnly = true)
    public AdminDashboardResponse getCounts() {
        AdminDashboardResponse counts = new AdminDashboardResponse();
        counts.setTotalDoctors(doctorReadRepo.count());
        counts.setTotalPatients(patientReadRepo.count());
        counts.setTotalAppointments(appointmentReadRepo.count());
        counts.setPendingAppointments(appointmentReadRepo.countByStatus(AppointmentStatus.PENDING));
        return counts;
    }
}
