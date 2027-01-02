package com.medislot.service.patient.rule;

import com.medislot.config.AppProperties;
import com.medislot.exception.BusinessRuleException;
import lombok.RequiredArgsConstructor;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.time.Clock;
import java.time.LocalDateTime;

@Component
@Order(10)
@RequiredArgsConstructor
public class BookingWindowRule implements BookingRule {

    private final Clock clock;
    private final AppProperties props;

    @Override
    public void check(BookingContext ctx) {
        LocalDateTime now = LocalDateTime.now(clock);
        if (ctx.getDate().isBefore(now.toLocalDate())) {
            throw new BusinessRuleException("Cannot book a past date");
        }
        if (ctx.getDate().isAfter(now.toLocalDate().plusDays(props.getMaxDaysAhead()))) {
            throw new BusinessRuleException("Bookings open only " + props.getMaxDaysAhead() + " days ahead");
        }
        if (LocalDateTime.of(ctx.getDate(), ctx.getStartTime()).isBefore(now)) {
            throw new BusinessRuleException("This time has already passed");
        }
    }
}
