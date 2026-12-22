package com.medislot.util;

import java.time.format.DateTimeFormatter;

public final class TimeFormats {

    public static final DateTimeFormatter HOUR_MINUTE = DateTimeFormatter.ofPattern("HH:mm");

    private TimeFormats() {
    }
}
