package com.xperience.hero.dto;

import com.xperience.hero.model.EventStatus;
import com.xperience.hero.model.RSVPResponse;
import com.xperience.hero.model.SeatStatus;

public record InviteResponse(
        Long eventId,
        String eventTitle,
        EventStatus eventStatus,
        String inviteeEmail,
        RSVPResponse response,
        SeatStatus seatStatus,
        String token
) {
}
