package com.xperience.hero.dto;

import java.time.LocalDateTime;

public record CreateEventRequest(
        String hostEmail,
        String title,
        String description,
        String location,
        LocalDateTime startAt,
        Integer maxCapacity
) {
}
