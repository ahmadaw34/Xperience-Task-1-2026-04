# Phase 1 Design: Event RSVP Manager

## Step 01 — Choose the setup
- Use the existing scaffold:
  - Backend: `hero-backend/` with Java 17, Spring Boot 4, Spring MVC, Spring Data JPA.
  - Database: PostgreSQL.
  - Frontend: `hero-frontend/` with React 19, TypeScript, Vite.
- Keep the backend as the authoritative domain layer and enforce all state rules there.
- Use unique invite tokens for invitees instead of full user auth in the first pass.

## Step 02 — Capture the raw feature brief
- A user can create an event with a title, description, date/time, location, and optional max-capacity.
- The creator becomes the **host** of that event.
- The host can invite people by email.
- Each invitee receives a unique link and can respond: **Yes / No / Maybe**.
- The host sees a live attendance dashboard with counts and a list of attendees.
- If the event has a max-capacity and it is reached, new "Yes" RSVPs go to a **waitlist**.
- A waitlisted attendee automatically moves to confirmed if a confirmed attendee changes their RSVP to No.
- The host can cancel the event or close it to further responses at any time.
- An invitee can change their RSVP at any point **before** the event starts.
- After the event start time, all RSVPs are locked.

## Step 03 — Write the problem statement
Build an event RSVP manager that lets a host create and invite attendees to a timed event, collect guest responses through unique invite links, enforce event capacity and late-lock rules, and keep event attendance accurate even when invites and cancellations happen concurrently.

## Step 04 — Define goals and non-goals
### Goals
- Host creates events with title, description, date/time, location, and optional capacity.
- Host invites attendees by email and generates unique RSVP links.
- Invitees submit and update RSVPs using Yes / No / Maybe.
- Confirmed requests are capped by capacity; excess Yes responses go to a waitlist.
- Waitlisted attendees are promoted automatically when space frees.
- Host dashboard shows counts and attendee state.
- Hosts can cancel or close events.
- RSVP changes are allowed until event start; locked afterward.

### Non-goals
- Full user authentication / SSO.
- External email delivery integration beyond a stub or placeholder.
- Public event discovery or browse-by-search.
- Payment, ticketing, or group reservations.
- Complex attendee profiles beyond name/email and RSVP state.

## Step 05 — Capture context and constraints
- This is a full-stack scaffold with separate backend and frontend folders.
- The backend uses Spring Boot and PostgreSQL; the frontend uses React and TypeScript.
- There is no existing auth system in the scaffold.
- The design should fit the local dev environment and avoid introducing heavyweight infra.
- Event time must be treated as the authoritative lock boundary.
- Capacity is optional; events without capacity should accept all Yes responses.

## Step 06 — Separate facts, assumptions, and open questions
### Facts
- The host creates the event and later invites attendees.
- Each invitee receives a unique link and responds with Yes / No / Maybe.
- Capacity enforces a waitlist and promotion logic.
- The host may cancel or close events.
- RSVP changes are locked after event start.

### Assumptions
- The host is the event creator and is trusted to control the event.
- Invitees are identified by an unguessable invite token.
- Waitlist order is first-come, first-served based on reply time.
- The host dashboard can be powered by backend queries rather than push events.
- RSVP state is stored per invitee, and an invite may start as "no response." 

### Open questions
- How should host identity be validated in the absence of full auth?
- Should closing an event before start be equivalent to locking all responses?
- Does canceling an event preserve RSVP history or mark attendees as inactive?
- Should a waitlisted attendee promoted by capacity increase be handled the same as promotion due to a No response?
- Does a changed RSVP from Yes to Maybe trigger waitlist promotion immediately?

## Step 07 — Identify actors and workflows
### Actors
- Host
- Invitee
- System

### Workflows
1. Host creates an event; it becomes open.
2. Host invites people by email; the system issues per-invite tokens.
3. Invitee opens their unique link and submits Yes / No / Maybe.
4. Invitee updates their RSVP before event start.
5. If capacity is full, new Yes answers are placed on a waitlist.
6. If a confirmed attendee changes to No/Maybe or capacity is increased, the earliest waitlisted Yes becomes confirmed.
7. Host views a dashboard of confirmed, waitlisted, maybe, and declined counts.
8. Host cancels or closes the event; the system prevents further RSVP changes.
9. After start time, system locks all RSVPs and rejects changes.

## Step 08 — Define invariants
- Capacity invariant: confirmed attendee count must never exceed `maxCapacity` when a capacity is set.
- Lock-after-start invariant: no RSVP changes are permitted once the event start time has passed.
- Waitlist promotion invariant: when confirmed count drops below capacity, the oldest waitlisted Yes moves to confirmed automatically.
- Closed event invariant: once an event is closed or canceled, no further RSVP changes are accepted.
- Unique invite invariant: an invitee can only update their own RSVP through their personal token.

## Step 09 — Generate first-pass architecture
### Backend responsibilities
- Event API: create events, close/cancel events, read event summary.
- Invite API: create invites, issue invite tokens, lookup invite state.
- RSVP API: submit and update responses, enforce transitions, manage waitlist.
- Rule engine: enforce capacity, lock-after-start, waitlist promotion, closed/canceled state.
- Persistence: JPA entities for Event, Invite/RSVP, token metadata.
- Consistency: transactionally enforce state invariants on update.

### Frontend responsibilities
- Host screens: event creation, attendee invite management, live dashboard.
- Invitee screen: RSVP form accessed by token link.
- Present counts, status labels, and warnings for closed or started events.
- Handle user flows without containing business rules.

### Boundaries
- Backend is authoritative for all event and RSVP state decisions.
- Frontend is an interface only and may be untrusted.
- The invite link token is the trust boundary for invitee identity.
- Host operations are a separate trust boundary from invitee operations.

## Step 10 — Define data ownership and state model
### Event state model
- `Event`
  - `id`
  - `hostEmail` / `hostId`
  - `title`
  - `description`
  - `location`
  - `startAt` (date/time)
  - `maxCapacity` (optional)
  - `status` = `OPEN` / `CLOSED` / `CANCELED`
  - `createdAt`, `updatedAt`

### Event state machine
- `OPEN` → `CLOSED` by host
- `OPEN` → `CANCELED` by host
- `OPEN` → `CLOSED` automatically at start time for locking semantics
- `CLOSED` and `CANCELED` are terminal for RSVP changes

### RSVP state model
- `RSVP`
  - `id`
  - `eventId`
  - `inviteeEmail`
  - `token`
  - `response` = `YES` / `NO` / `MAYBE` / `PENDING`
  - `seatStatus` = `CONFIRMED` / `WAITLISTED` / `NONE`
  - `respondedAt`
  - `createdAt`
  - `updatedAt`

### RSVP state machine
- `PENDING` → `NO` (declined)
- `PENDING` → `MAYBE`
- `PENDING` → `YES` → `CONFIRMED` if seats available
- `PENDING` → `YES` → `WAITLISTED` if full
- `CONFIRMED` → `NO` / `MAYBE` → release seat and trigger promotion
- `WAITLISTED` → `YES` / `CONFIRMED` if promoted
- `WAITLISTED` → `NO` / `MAYBE` → remove from waitlist

### Ownership
- Backend owns all transitions and state validation.
- Event state belongs to event entity.
- RSVP state belongs to the invitee’s RSVP record.
- Frontend stores only view state and input values.

## Step 11 — Add trust boundaries and security notes
### Trust boundaries
- Host actions are trusted only for the event they created.
- Invitee actions are trusted only for the invite token they present.
- The frontend is untrusted; backend must validate tokens, event status, and capacities.

### Security notes
- Use unguessable UUID tokens for invite links.
- Store invite tokens in the database and validate them on every RSVP request.
- If possible, hash tokens at rest; otherwise keep them secret in development.
- Do not allow one invitee to update another invitee’s RSVP.
- Host endpoints should verify `hostEmail` or `hostId` against the event owner field.
- Reject all RSVP updates for events that are `CLOSED`, `CANCELED`, or past `startAt`.

## Step 12 — Add concurrency and correctness notes
### Concurrency scenarios
- Two invitees submit `YES` concurrently when only one seat remains.
  - Acquire a transactional lock on the event row.
  - Recompute confirmed count inside the transaction.
  - Assign one RSVP `CONFIRMED` and the other `WAITLISTED`.
- Confirmed attendee changes from `YES` to `NO` while a waitlisted attendee exists.
  - Release the seat inside the same transaction.
  - Promote the oldest `WAITLISTED` RSVP to `CONFIRMED` before commit.

### Correctness notes
- All RSVP writes must check `event.status`, `event.startAt`, and current capacity in the same transaction.
- Waitlist promotion is a side effect of seat release and must happen synchronously in the same transaction.
- A canceled or closed event must reject updates even if the start time has not yet passed.
- Use pessimistic locking or repeatable-read transaction semantics for the critical event/RSVP path.

## Step 13 — Add scalability and multi-tenancy notes
- Keep the backend stateless so multiple instances can run behind a load balancer.
- Store all event and RSVP data in PostgreSQL as the source of truth.
- Add database indexes on `event_id`, `token`, `status`, and `seatStatus`.
- Use pagination for host dashboard attendee lists to support large invite lists.
- Treat each event as an isolated tenant scope; separate queries by `event_id` and `hostEmail`.
- Use background processing only for non-critical work (email sending, report generation).
- For very large invite lists, batch invite creation instead of one record per request.

## Step 14 — Add risks and failure notes
- Token leakage: if an invite link is leaked, anyone with the link can update that invitee’s response.
- Email delivery failure: invitees may not receive links; host dashboard may not reflect communication status.
- Race conditions: weak transaction handling can allow capacity to be exceeded or wrongful promotions.
- Clock skew: client-side clocks are not trusted; use server time for `startAt` lock enforcement.
- Cancellation semantics: making `CANCELED` terminal must be consistent for all attendees.
- Complexity: supporting both `CLOSED` and `CANCELED` increases rules surface area.

## Step 15 — Generate alternatives and tradeoffs
### Alternative 1: No waitlist
- Simpler implementation.
- Reject extra `YES` RSVPs when capacity is full.
- Tradeoff: worse user experience for guests who want to stay on a list.

### Alternative 2: Full user authentication
- Stronger security and better host/invitee separation.
- Tradeoff: much more work and outside this task’s scope.

### Alternative 3: Separate invite and response objects
- Could model invitations separately from RSVPs.
- Tradeoff: more normalized domain and auditability vs higher implementation complexity.

### Alternative 4: Event update after start
- Allow changes after start and then mark them late.
- Tradeoff: simpler from a UI perspective but violates the brief and weakens invariants.

### Chosen approach
- Use invite-token-based RSVP flow with event-level locking in the backend.
- Support waitlist promotion and locked states to match the feature brief.

## Step 16 — Add rollout / migration notes
- Roll out core event creation, invite generation, and RSVP submission first.
- Next add capacity handling and waitlist promotion.
- Finally add host dashboard, event closing/canceling, and start-time locking.
- Migrate the database with a schema for `events` and `rsvps`.
- If the host model evolves, add a `users` table later and keep `hostEmail` as a stable identifier.
- Future migration: convert token-based invites to authenticated users by linking invite records to user accounts.

## Step 17 — Assemble the first complete design draft
This document captures the event RSVP manager design from problem definition through backend/frontend boundaries, state machines, invariants, concurrency, and rollout.
It is intended as the first complete draft and includes:
- raw feature brief,
- explicit event and RSVP state models,
- named invariants,
- trust boundaries,
- concurrency scenarios,
- risks and tradeoffs,
- and open questions.

## Step 18 — Run the pre-review weakness check
- [x] Problem statement is clear.
- [x] Scope is bounded with explicit non-goals.
- [x] Facts, assumptions, and open questions are separated.
- [x] Actor workflows are defined.
- [x] Invariants are named and explicit.
- [x] Architecture boundaries are described.
- [x] Data ownership and state model are explicit.
- [x] Trust boundaries are called out.
- [x] Concurrency correctness is addressed with a real scenario.
- [x] Scalability, risks, alternatives, and rollout notes are present.

### Remaining open questions
- How should host identity be authorized in the current scaffold?
- Should closing before start be treated differently than canceling?
- Does capacity increase trigger the same waitlist promotion behavior as a confirmed decline?
- Should tokens be hashed at rest in this implementation?
