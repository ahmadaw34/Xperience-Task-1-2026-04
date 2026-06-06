export interface CreateEventRequest {
  title: string
  description: string
  location: string
  startAt: string
  hostEmail: string
  maxCapacity: number
}

export interface CreateEventResponse {
  eventId: number
}

export interface EventSummaryResponse {
  eventId: number
  title: string
  description: string
  location: string
  startAt: string
  maxCapacity: number
  status: string
  confirmedCount: number
  waitlistedCount: number
  maybeCount: number
  declinedCount: number
  pendingCount: number
}

export interface CreateInviteRequest {
  inviteeEmails: string[]
}

export interface InviteSummaryResponse {
  inviteeEmail: string
  token: string
}

export interface InviteResponse {
  eventId: number
  eventTitle: string
  eventStatus: string
  inviteeEmail: string
  response: string
  seatStatus: string
  token: string
}

export interface SubmitRsvpRequest {
  response: 'YES' | 'MAYBE' | 'NO'
}

export interface RsvpSummaryResponse {
  inviteeEmail: string
  response: string
  seatStatus: string
  respondedAt: string
}
