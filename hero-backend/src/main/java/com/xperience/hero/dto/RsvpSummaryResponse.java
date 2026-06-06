package com.xperience.hero.dto;

import com.xperience.hero.model.RSVPResponse;
import com.xperience.hero.model.SeatStatus;

import java.time.LocalDateTime;

public record RsvpSummaryResponse(
        String inviteeEmail,
        RSVPResponse response,
        SeatStatus seatStatus,
        LocalDateTime respondedAt
) {
}
