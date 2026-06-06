package com.xperience.hero.repository;

import com.xperience.hero.model.Rsvp;
import com.xperience.hero.model.SeatStatus;
import com.xperience.hero.model.RSVPResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RsvpRepository extends JpaRepository<Rsvp, Long> {

    Optional<Rsvp> findByToken(String token);

    List<Rsvp> findByEventId(Long eventId);

    List<Rsvp> findByEventIdAndSeatStatusOrderByRespondedAtAsc(Long eventId, SeatStatus seatStatus);

    long countByEventIdAndSeatStatus(Long eventId, SeatStatus seatStatus);

    long countByEventIdAndResponse(Long eventId, RSVPResponse response);

    List<Rsvp> findByEventIdAndResponse(Long eventId, RSVPResponse response);
}
