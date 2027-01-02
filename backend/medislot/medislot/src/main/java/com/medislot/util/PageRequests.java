package com.medislot.util;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

public final class PageRequests {

    private static final int DEFAULT_SIZE = 10;
    private static final int MAX_SIZE = 50;

    private static final Sort BY_APPOINTMENT_TIME = Sort.by("appointmentDate", "startTime", "id");

    private PageRequests() {
    }

    public static PageRequest sortedById(int page, int size) {
        return sorted(page, size, Sort.by("id").ascending());
    }

    public static PageRequest earliestAppointmentFirst(int page, int size) {
        return sorted(page, size, BY_APPOINTMENT_TIME.ascending());
    }

    public static PageRequest latestAppointmentFirst(int page, int size) {
        return sorted(page, size, BY_APPOINTMENT_TIME.descending());
    }

    private static PageRequest sorted(int page, int size, Sort sort) {
        return PageRequest.of(Math.max(page, 0), safeSize(size), sort);
    }

    private static int safeSize(int size) {
        return size < 1 ? DEFAULT_SIZE : Math.min(size, MAX_SIZE);
    }
}
