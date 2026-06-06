package com.xperience.hero.controller;

import com.xperience.hero.dto.*;
import com.xperience.hero.model.Rsvp;
import com.xperience.hero.service.EventService;
import com.xperience.hero.service.RsvpService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class EventController {

    private final EventService eventService;
    private final RsvpService rsvpService;

    public EventController(EventService eventService, RsvpService rsvpService) {
        this.eventService = eventService;
        this.rsvpService = rsvpService;
    }

    @PostMapping("/events")
    public ResponseEntity<CreateEventResponse> createEvent(@RequestBody CreateEventRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.createEvent(request));
    }

    @GetMapping("/events/{eventId}")
    public ResponseEntity<EventSummaryResponse> getEvent(@PathVariable Long eventId) {
        return ResponseEntity.ok(eventService.getEventSummary(eventId));
    }

    @PostMapping("/events/{eventId}/invites")
    public ResponseEntity<List<InviteSummaryResponse>> createInvites(
            @PathVariable Long eventId,
            @RequestBody CreateInviteRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(eventService.createInvites(eventId, request));
    }

    @PostMapping("/events/{eventId}/close")
    public ResponseEntity<Void> closeEvent(@PathVariable Long eventId) {
        eventService.closeEvent(eventId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/events/{eventId}/cancel")
    public ResponseEntity<Void> cancelEvent(@PathVariable Long eventId) {
        eventService.cancelEvent(eventId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/invites/{token}")
    public ResponseEntity<InviteResponse> getInvite(@PathVariable String token) {
        Rsvp rsvp = eventService.getInviteByToken(token);
        return ResponseEntity.ok(new InviteResponse(
                rsvp.getEvent().getId(),
                rsvp.getEvent().getTitle(),
                rsvp.getEvent().getStatus(),
                rsvp.getInviteeEmail(),
                rsvp.getResponse(),
                rsvp.getSeatStatus(),
                rsvp.getToken()
        ));
    }

    @PostMapping("/invites/{token}/rsvp")
    public ResponseEntity<RsvpSummaryResponse> submitRsvp(
            @PathVariable String token,
            @RequestBody SubmitRsvpRequest request
    ) {
        return ResponseEntity.ok(rsvpService.submitRsvp(token, request));
    }
}
