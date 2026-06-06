import { useState, type FormEvent } from 'react'
import './App.css'
import {
  createEvent,
  getEventById,
  createInvites,
  closeEvent,
  cancelEvent,
  getInviteByToken,
  submitRsvp,
} from './services/eventApi'
import type {
  CreateEventRequest,
  CreateEventResponse,
  EventSummaryResponse,
  CreateInviteRequest,
  InviteSummaryResponse,
  InviteResponse,
  SubmitRsvpRequest,
  RsvpSummaryResponse,
} from './types'

const initialFormState: CreateEventRequest = {
  title: '',
  description: '',
  location: '',
  startAt: new Date().toISOString().slice(0, 16),
  hostEmail: '',
  maxCapacity: 10,
}

function App() {
  const [form, setForm] = useState<CreateEventRequest>(initialFormState)
  const [createResult, setCreateResult] = useState<CreateEventResponse | null>(null)
  const [createError, setCreateError] = useState<string | null>(null)
  const [createLoading, setCreateLoading] = useState(false)

  const [fetchEventId, setFetchEventId] = useState('')
  const [eventResult, setEventResult] = useState<EventSummaryResponse | null>(null)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [fetchLoading, setFetchLoading] = useState(false)

  const [inviteEventId, setInviteEventId] = useState('')
  const [inviteeEmails, setInviteeEmails] = useState('')
  const [inviteResult, setInviteResult] = useState<InviteSummaryResponse[] | null>(null)
  const [inviteError, setInviteError] = useState<string | null>(null)
  const [inviteLoading, setInviteLoading] = useState(false)

  const [manageEventId, setManageEventId] = useState('')
  const [manageResult, setManageResult] = useState<string | null>(null)
  const [manageError, setManageError] = useState<string | null>(null)
  const [manageLoading, setManageLoading] = useState(false)

  const [inviteToken, setInviteToken] = useState('')
  const [inviteDetails, setInviteDetails] = useState<InviteResponse | null>(null)
  const [inviteLookupError, setInviteLookupError] = useState<string | null>(null)
  const [lookupInviteLoading, setLookupInviteLoading] = useState(false)

  const [rsvpToken, setRsvpToken] = useState('')
  const [rsvpResponse, setRsvpResponse] = useState<SubmitRsvpRequest['response']>('YES')
  const [rsvpResult, setRsvpResult] = useState<RsvpSummaryResponse | null>(null)
  const [rsvpError, setRsvpError] = useState<string | null>(null)
  const [rsvpLoading, setRsvpLoading] = useState(false)

  const handleChange = (field: keyof CreateEventRequest, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: field === 'maxCapacity' ? Number(value) : value,
    }))
  }

  const parseEmails = (value: string) =>
    value
      .split(/[,\n\r]+/)
      .map((email) => email.trim())
      .filter(Boolean)

  const onCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCreateError(null)
    setCreateResult(null)
    setCreateLoading(true)

    try {
      const result = await createEvent(form)
      setCreateResult(result)
      setForm(initialFormState)
    } catch (error) {
      setCreateError((error as Error)?.message ?? 'Unable to create event')
    } finally {
      setCreateLoading(false)
    }
  }

  const onFetchSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFetchError(null)
    setEventResult(null)

    if (!fetchEventId.trim()) {
      setFetchError('Please enter an event id.')
      return
    }

    setFetchLoading(true)
    try {
      const result = await getEventById(fetchEventId.trim())
      setEventResult(result)
    } catch (error) {
      setFetchError((error as Error)?.message ?? 'Unable to fetch event')
    } finally {
      setFetchLoading(false)
    }
  }

  const onInviteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setInviteError(null)
    setInviteResult(null)

    if (!inviteEventId.trim() || !inviteeEmails.trim()) {
      setInviteError('Provide an event id and at least one email.')
      return
    }

    const emails = parseEmails(inviteeEmails)
    if (!emails.length) {
      setInviteError('Enter valid email addresses separated by commas or new lines.')
      return
    }

    setInviteLoading(true)
    try {
      const result = await createInvites(inviteEventId.trim(), { inviteeEmails: emails })
      setInviteResult(result)
      setInviteeEmails('')
    } catch (error) {
      setInviteError((error as Error)?.message ?? 'Unable to send invites')
    } finally {
      setInviteLoading(false)
    }
  }

  const onLookupInviteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setInviteLookupError(null)
    setInviteDetails(null)

    if (!inviteToken.trim()) {
      setInviteLookupError('Please enter an invite token.')
      return
    }

    setLookupInviteLoading(true)
    try {
      const result = await getInviteByToken(inviteToken.trim())
      setInviteDetails(result)
    } catch (error) {
      setInviteLookupError((error as Error)?.message ?? 'Unable to load invite')
    } finally {
      setLookupInviteLoading(false)
    }
  }

  const onSubmitRsvp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRsvpError(null)
    setRsvpResult(null)

    if (!rsvpToken.trim()) {
      setRsvpError('Please enter an invite token.')
      return
    }

    setRsvpLoading(true)
    try {
      const result = await submitRsvp(rsvpToken.trim(), { response: rsvpResponse })
      setRsvpResult(result)
    } catch (error) {
      setRsvpError((error as Error)?.message ?? 'Unable to submit RSVP')
    } finally {
      setRsvpLoading(false)
    }
  }

  const onCloseEvent = async () => {
    setManageError(null)
    setManageResult(null)

    if (!manageEventId.trim()) {
      setManageError('Please enter an event id to close.')
      return
    }

    setManageLoading(true)
    try {
      await closeEvent(manageEventId.trim())
      setManageResult(`Event ${manageEventId.trim()} is now closed.`)
    } catch (error) {
      setManageError((error as Error)?.message ?? 'Unable to close event')
    } finally {
      setManageLoading(false)
    }
  }

  const onCancelEvent = async () => {
    setManageError(null)
    setManageResult(null)

    if (!manageEventId.trim()) {
      setManageError('Please enter an event id to cancel.')
      return
    }

    setManageLoading(true)
    try {
      await cancelEvent(manageEventId.trim())
      setManageResult(`Event ${manageEventId.trim()} is now canceled.`)
    } catch (error) {
      setManageError((error as Error)?.message ?? 'Unable to cancel event')
    } finally {
      setManageLoading(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <h1>Hero Event Manager</h1>
        <p>Use every backend request from the UI: create events, fetch events, send invites, manage events, look up invites, and submit RSVPs.</p>
      </section>

      <section className="panel">
        <h2>Create a new event</h2>
        <form className="form-grid" onSubmit={onCreateSubmit}>
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Summer launch"
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Event details"
              rows={4}
              required
            />
          </label>
          <label>
            Location
            <input
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="Main hall"
              required
            />
          </label>
          <label>
            Start time
            <input
              type="datetime-local"
              value={form.startAt}
              onChange={(e) => handleChange('startAt', e.target.value)}
              required
            />
          </label>
          <label>
            Host email
            <input
              type="email"
              value={form.hostEmail}
              onChange={(e) => handleChange('hostEmail', e.target.value)}
              placeholder="host@example.com"
              required
            />
          </label>
          <label>
            Max capacity
            <input
              type="number"
              min={1}
              value={form.maxCapacity}
              onChange={(e) => handleChange('maxCapacity', e.target.value)}
              required
            />
          </label>

          <button type="submit" className="primary" disabled={createLoading}>
            {createLoading ? 'Saving…' : 'Add event'}
          </button>
        </form>

        {createResult && (
          <div className="message success">
            Event created with id <strong>{createResult.id}</strong>.
          </div>
        )}
        {createError && <div className="message error">{createError}</div>}
      </section>

      <section className="panel">
        <h2>Find an event by id</h2>
        <form className="lookup-form" onSubmit={onFetchSubmit}>
          <input
            value={fetchEventId}
            onChange={(e) => setFetchEventId(e.target.value)}
            placeholder="Enter event id"
          />
          <button type="submit" className="secondary" disabled={fetchLoading}>
            {fetchLoading ? 'Looking…' : 'Fetch event'}
          </button>
        </form>

        {eventResult && (
          <div className="event-card">
            <p className="badge">{eventResult.status}</p>
            <h3>{eventResult.title}</h3>
            <p>{eventResult.description}</p>
            <div className="event-details">
              <span>{eventResult.location}</span>
              <span>{new Date(eventResult.startAt).toLocaleString()}</span>
            </div>
            <div className="stats">
              <span>Capacity: {eventResult.maxCapacity}</span>
              <span>Confirmed: {eventResult.confirmedCount}</span>
              <span>Waitlisted: {eventResult.waitlistedCount}</span>
              <span>Maybe: {eventResult.maybeCount}</span>
              <span>Declined: {eventResult.declinedCount}</span>
              <span>Pending: {eventResult.pendingCount}</span>
            </div>
          </div>
        )}
        {fetchError && <div className="message error">{fetchError}</div>}
      </section>

      <section className="panel">
        <h2>Invite attendees</h2>
        <form className="form-grid" onSubmit={onInviteSubmit}>
          <label>
            Event id
            <input
              value={inviteEventId}
              onChange={(e) => setInviteEventId(e.target.value)}
              placeholder="Event id"
              required
            />
          </label>
          <label>
            Invitee emails
            <textarea
              value={inviteeEmails}
              onChange={(e) => setInviteeEmails(e.target.value)}
              placeholder="one email per line or comma separated"
              rows={4}
              required
            />
          </label>
          <button type="submit" className="primary" disabled={inviteLoading}>
            {inviteLoading ? 'Sending…' : 'Send invites'}
          </button>
        </form>

        {inviteResult && (
          <div className="event-card">
            <h3>Invites sent</h3>
            <ul>
              {inviteResult.map((invite) => (
                <li key={invite.token}>
                  {invite.inviteeEmail}: <code>{invite.token}</code>
                </li>
              ))}
            </ul>
          </div>
        )}
        {inviteError && <div className="message error">{inviteError}</div>}
      </section>

      <section className="panel">
        <h2>Manage event</h2>
        <form className="lookup-form" onSubmit={(event) => event.preventDefault()}>
          <input
            value={manageEventId}
            onChange={(e) => setManageEventId(e.target.value)}
            placeholder="Event id"
          />
          <div className="button-row">
            <button type="button" className="secondary" onClick={onCloseEvent} disabled={manageLoading}>
              {manageLoading ? 'Closing…' : 'Close event'}
            </button>
            <button type="button" className="secondary" onClick={onCancelEvent} disabled={manageLoading}>
              {manageLoading ? 'Canceling…' : 'Cancel event'}
            </button>
          </div>
        </form>

        {manageResult && <div className="message success">{manageResult}</div>}
        {manageError && <div className="message error">{manageError}</div>}
      </section>

      <section className="panel">
        <h2>Lookup invite token</h2>
        <form className="lookup-form" onSubmit={onLookupInviteSubmit}>
          <input
            value={inviteToken}
            onChange={(e) => setInviteToken(e.target.value)}
            placeholder="Invite token"
          />
          <button type="submit" className="secondary" disabled={lookupInviteLoading}>
            {lookupInviteLoading ? 'Loading…' : 'Lookup invite'}
          </button>
        </form>

        {inviteDetails && (
          <div className="event-card">
            <p className="badge">{inviteDetails.eventStatus}</p>
            <h3>{inviteDetails.eventTitle}</h3>
            <div className="event-details">
              <span>{inviteDetails.inviteeEmail}</span>
              <span>{inviteDetails.response || 'No response yet'}</span>
              <span>{inviteDetails.seatStatus}</span>
            </div>
            <p>Token: <code>{inviteDetails.token}</code></p>
          </div>
        )}
        {inviteLookupError && <div className="message error">{inviteLookupError}</div>}
      </section>

      <section className="panel">
        <h2>Submit RSVP</h2>
        <form className="form-grid" onSubmit={onSubmitRsvp}>
          <label>
            Invite token
            <input
              value={rsvpToken}
              onChange={(e) => setRsvpToken(e.target.value)}
              placeholder="Invite token"
            />
          </label>
          <label>
            Response
            <select value={rsvpResponse} onChange={(e) => setRsvpResponse(e.target.value as SubmitRsvpRequest['response'])}>
              <option value="YES">Yes</option>
              <option value="MAYBE">Maybe</option>
              <option value="NO">No</option>
            </select>
          </label>
          <button type="submit" className="primary" disabled={rsvpLoading}>
            {rsvpLoading ? 'Submitting…' : 'Submit RSVP'}
          </button>
        </form>

        {rsvpResult && (
          <div className="event-card">
            <h3>RSVP recorded</h3>
            <div className="event-details">
              <span>{rsvpResult.inviteeEmail}</span>
              <span>{rsvpResult.response}</span>
              <span>{rsvpResult.seatStatus}</span>
            </div>
            <p>Answered at {new Date(rsvpResult.respondedAt).toLocaleString()}</p>
          </div>
        )}
        {rsvpError && <div className="message error">{rsvpError}</div>}
      </section>
    </main>
  )
}

export default App
