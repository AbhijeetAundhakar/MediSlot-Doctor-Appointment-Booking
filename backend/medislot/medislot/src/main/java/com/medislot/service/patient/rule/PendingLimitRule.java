package com.medislot.service.patient.rule;

import com.medislot.config.AppProperties;
import com.medislot.entity.enums.AppointmentStatus;
import com.medislot.exception.BusinessRuleException;
import com.medislot.repository.common.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(30)
@RequiredArgsConstructor
public class PendingLimitRule implements BookingRule {

    private final AppointmentRepository appointmentRepo;
    private final AppProperties props;

    @Override
    public void check(BookingContext ctx) {
        if (appointmentRepo.countByPatientIdAndStatus(ctx.getPatient().getId(), AppointmentStatus.PENDING)
                >= props.getMaxPendingPerPatient()) {
            throw new BusinessRuleException("You already have " + props.getMaxPendingPerPatient() + " pending requests");
        }
    }
}
