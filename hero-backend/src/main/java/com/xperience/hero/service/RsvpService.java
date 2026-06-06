package com.xperience.hero.service;

import com.xperience.hero.dto.RsvpSummaryResponse;
import com.xperience.hero.dto.SubmitRsvpRequest;
import com.xperience.hero.model.Event;
import com.xperience.hero.model.RSVPResponse;
import com.xperience.hero.model.Rsvp;
import com.xperience.hero.model.SeatStatus;
import com.xperience.hero.repository.EventRepository;
import com.xperience.hero.repository.RsvpRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class RsvpService {

    private final RsvpRepository rsvpRepository;
    private final EventRepository eventRepository;

    public RsvpService(RsvpRepository rsvpRepository, EventRepository eventRepository) {
        this.rsvpRepository = rsvpRepository;
        this.eventRepository = eventRepository;
    }

    @Transactional
    public RsvpSummaryResponse submitRsvp(String token, SubmitRsvpRequest request) {
        Rsvp rsvp = rsvpRepository.findByToken(token)
                .orElseThrow(() -> new NoSuchElementException("Invite not found"));
        Event event = rsvp.getEvent();
        LocalDateTime now = LocalDateTime.now();

        if (event.getStatus() != com.xperience.hero.model.EventStatus.OPEN) {
            throw new IllegalStateException("Event is not open for RSVPs");
        }
        if (!event.getStartAt().isAfter(now)) {
            throw new IllegalStateException("RSVPs are locked after event start time");
        }

        RSVPResponse newResponse = request.response();
        SeatStatus oldSeatStatus = rsvp.getSeatStatus();
        rsvp.setResponse(newResponse);
        rsvp.setRespondedAt(now);

        if (newResponse == RSVPResponse.YES) {
            if (event.getMaxCapacity() == null) {
                rsvp.setSeatStatus(SeatStatus.CONFIRMED);
            } else {
                long confirmedCount = rsvpRepository.countByEventIdAndSeatStatus(event.getId(), SeatStatus.CONFIRMED);
                boolean currentlyConfirmed = oldSeatStatus == SeatStatus.CONFIRMED;
                if (!currentlyConfirmed && confirmedCount >= event.getMaxCapacity()) {
                    rsvp.setSeatStatus(SeatStatus.WAITLISTED);
                } else {
                    rsvp.setSeatStatus(SeatStatus.CONFIRMED);
                }
            }
        } else {
            rsvp.setSeatStatus(SeatStatus.NONE);
            if (oldSeatStatus == SeatStatus.CONFIRMED) {
                releaseSeatAndPromoteWaitlist(event);
            }
        }

        Rsvp saved = rsvpRepository.save(rsvp);
        return new RsvpSummaryResponse(saved.getInviteeEmail(), saved.getResponse(), saved.getSeatStatus(), saved.getRespondedAt());
    }

    private void releaseSeatAndPromoteWaitlist(Event event) {
        List<Rsvp> waitlisted = rsvpRepository.findByEventIdAndSeatStatusOrderByRespondedAtAsc(event.getId(), SeatStatus.WAITLISTED);
        if (!waitlisted.isEmpty()) {
            Rsvp next = waitlisted.get(0);
            next.setSeatStatus(SeatStatus.CONFIRMED);
            next.setRespondedAt(LocalDateTime.now());
            rsvpRepository.save(next);
        }
    }
}
