import type {
  CreateEventRequest,
  CreateEventResponse,
  EventSummaryResponse,
  CreateInviteRequest,
  InviteSummaryResponse,
  InviteResponse,
  SubmitRsvpRequest,
  RsvpSummaryResponse,
} from '../types'

async function fetchJson<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...init,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(errorText || `Request failed with status ${response.status}`)
  }

  return await response.json()
}

async function sendNoContent(input: RequestInfo, init?: RequestInit): Promise<void> {
  const response = await fetch(input, init)
  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(errorText || `Request failed with status ${response.status}`)
  }
}

export function createEvent(request: CreateEventRequest): Promise<CreateEventResponse> {
  return fetchJson<CreateEventResponse>('/api/events', {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export function getEventById(eventId: string): Promise<EventSummaryResponse> {
  return fetchJson<EventSummaryResponse>(`/api/events/${encodeURIComponent(eventId)}`)
}

export function createInvites(
  eventId: string,
  request: CreateInviteRequest
): Promise<InviteSummaryResponse[]> {
  return fetchJson<InviteSummaryResponse[]>(`/api/events/${encodeURIComponent(eventId)}/invites`, {
    method: 'POST',
    body: JSON.stringify(request),
  })
}

export function closeEvent(eventId: string): Promise<void> {
  return sendNoContent(`/api/events/${encodeURIComponent(eventId)}/close`, {
    method: 'POST',
  })
}

export function cancelEvent(eventId: string): Promise<void> {
  return sendNoContent(`/api/events/${encodeURIComponent(eventId)}/cancel`, {
    method: 'POST',
  })
}

export function getInviteByToken(token: string): Promise<InviteResponse> {
  return fetchJson<InviteResponse>(`/api/invites/${encodeURIComponent(token)}`)
}

export function submitRsvp(
  token: string,
  request: SubmitRsvpRequest
): Promise<RsvpSummaryResponse> {
  return fetchJson<RsvpSummaryResponse>(`/api/invites/${encodeURIComponent(token)}/rsvp`, {
    method: 'POST',
    body: JSON.stringify(request),
  })
}
