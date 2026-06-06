package com.xperience.hero.service;

import com.xperience.hero.model.Event;
import com.xperience.hero.model.EventStatus;
import com.xperience.hero.model.SeatStatus;
import com.xperience.hero.repository.EventRepository;
import com.xperience.hero.repository.RsvpRepository;
import com.xperience.hero.dto.CreateEventRequest;
import com.xperience.hero.dto.CreateEventResponse;
import com.xperience.hero.dto.CreateInviteRequest;
import com.xperience.hero.dto.EventSummaryResponse;
import com.xperience.hero.dto.InviteSummaryResponse;
import com.xperience.hero.model.Rsvp;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final RsvpRepository rsvpRepository;

    public EventService(EventRepository eventRepository, RsvpRepository rsvpRepository) {
        this.eventRepository = eventRepository;
        this.rsvpRepository = rsvpRepository;
    }

    public CreateEventResponse createEvent(CreateEventRequest request) {
        Event event = new Event();
        event.setHostEmail(request.hostEmail());
        event.setTitle(request.title());
        event.setDescription(request.description());
        event.setLocation(request.location());
        event.setStartAt(request.startAt());
        event.setMaxCapacity(request.maxCapacity());
        event.setStatus(EventStatus.OPEN);
        Event saved = eventRepository.save(event);
        return new CreateEventResponse(saved.getId());
    }

    public EventSummaryResponse getEventSummary(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new NoSuchElementException("Event not found"));
        long confirmed = rsvpRepository.countByEventIdAndSeatStatus(eventId, SeatStatus.CONFIRMED);
        long waitlisted = rsvpRepository.countByEventIdAndSeatStatus(eventId, SeatStatus.WAITLISTED);
        long maybe = rsvpRepository.countByEventIdAndResponse(eventId, com.xperience.hero.model.RSVPResponse.MAYBE);
        long declined = rsvpRepository.countByEventIdAndResponse(eventId, com.xperience.hero.model.RSVPResponse.NO);
        long pending = rsvpRepository.countByEventIdAndResponse(eventId, com.xperience.hero.model.RSVPResponse.PENDING);
        return new EventSummaryResponse(
                event.getId(),
                event.getTitle(),
                event.getDescription(),
                event.getLocation(),
                event.getStartAt(),
                event.getMaxCapacity(),
                event.getStatus(),
                confirmed,
                waitlisted,
                maybe,
                declined,
                pending
        );
    }

    @Transactional
    public List<InviteSummaryResponse> createInvites(Long eventId, CreateInviteRequest request) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new NoSuchElementException("Event not found"));

        List<InviteSummaryResponse> invitations = new ArrayList<>();
        for (String email : request.inviteeEmails()) {
            Rsvp rsvp = new Rsvp();
            rsvp.setEvent(event);
            rsvp.setInviteeEmail(email);
            rsvp.setToken(UUID.randomUUID().toString());
            rsvp.setResponse(com.xperience.hero.model.RSVPResponse.PENDING);
            rsvp.setSeatStatus(SeatStatus.NONE);
            rsvpRepository.save(rsvp);
            invitations.add(new InviteSummaryResponse(rsvp.getInviteeEmail(), rsvp.getToken()));
        }

        return invitations;
    }

    @Transactional
    public void closeEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new NoSuchElementException("Event not found"));
        event.setStatus(EventStatus.CLOSED);
        eventRepository.save(event);
    }

    @Transactional
    public void cancelEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new NoSuchElementException("Event not found"));
        event.setStatus(EventStatus.CANCELED);
        eventRepository.save(event);
    }

    public Rsvp getInviteByToken(String token) {
        return rsvpRepository.findByToken(token)
                .orElseThrow(() -> new NoSuchElementException("Invite not found"));
    }
}
