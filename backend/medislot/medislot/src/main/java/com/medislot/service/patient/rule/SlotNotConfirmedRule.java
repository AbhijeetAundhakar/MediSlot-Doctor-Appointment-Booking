package com.medislot.service.patient.rule;

import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.SlotAlreadyBookedException;
import com.medislot.repository.common.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(20)
@RequiredArgsConstructor
public class SlotNotConfirmedRule implements BookingRule {

    private final AppointmentRepository appointmentRepo;

    @Override
    public void check(BookingContext ctx) {
        if (appointmentRepo.existsByDoctorIdAndAppointmentDateAndStartTimeAndStatus(
                ctx.getDoctor().getId(), ctx.getDate(), ctx.getStartTime(), AppointmentStatus.CONFIRMED)) {
            throw new SlotAlreadyBookedException();
        }
    }
}
