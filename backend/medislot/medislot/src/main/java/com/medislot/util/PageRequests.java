package com.medislot.util;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

public final class PageRequests {

    private static final int DEFAULT_SIZE = 10;
    private static final int MAX_SIZE = 50;

    private PageRequests() {
    }

    public static PageRequest sortedById(int page, int size) {
        return PageRequest.of(Math.max(page, 0), safeSize(size), Sort.by("id").ascending());
    }

    private static int safeSize(int size) {
        return size < 1 ? DEFAULT_SIZE : Math.min(size, MAX_SIZE);
    }
}
