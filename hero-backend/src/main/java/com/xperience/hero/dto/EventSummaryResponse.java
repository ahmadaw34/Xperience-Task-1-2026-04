package com.xperience.hero.dto;

import com.xperience.hero.model.EventStatus;

import java.time.LocalDateTime;

public record EventSummaryResponse(
        Long eventId,
        String title,
        String description,
        String location,
        LocalDateTime startAt,
        Integer maxCapacity,
        EventStatus status,
        long confirmedCount,
        long waitlistedCount,
        long maybeCount,
        long declinedCount,
        long pendingCount
) {
}
