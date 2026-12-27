import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Itinerary, PriceBreakdown, Alert } from './Bits.jsx'
import { post, friendly } from '../lib/api.js'
import { moneyExact, dateOf } from '../lib/format.js'

// Itinerary, passengers, reference and receipt for one booking. Used on the confirmation page and My trips.
export default function TripView({ booking: b, onChanged, printable = false }) {
  const [quote, setQuote] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)
  const it = b.itinerary
  const cancelled = b.cancelled

  async function ask() {
    setBusy(true); setErr(null)
    try { setQuote(await post(`/v1/bookings/${encodeURIComponent(b.orderId)}/cancel`, { confirm: false })) } catch (e) { setErr(e) } finally { setBusy(false) }
  }
  async function confirm() {
    setBusy(true); setErr(null)
    try { const r = await post(`/v1/bookings/${encodeURIComponent(b.orderId)}/cancel`, { confirm: true }); setQuote(null); onChanged?.(r) } catch (e) { setErr(e) } finally { setBusy(false) }
  }

  return (
    <div className="trip-view">
      <div className="panel ref-panel">
        <div>
          <p className="muted small">Booking reference</p>
          <p className="ref">{cancelled ? 'Cancelled' : (b.bookingReference || 'Pending')}</p>
        </div>
        {!cancelled && <span className="chip chip-good">Confirmed</span>}
        {cancelled && <span className="chip">Cancelled</span>}
      </div>
      {cancelled && b.refundCents > 0 && <Alert tone="info">Your refund of <strong>{moneyExact(b.refundCents, b.currency)}</strong> is on its way to your card. Banks usually take 5 to 10 business days.</Alert>}
      <div className="trip-cols">
        <div className="panel">
          <h2>Flight</h2>
          {it ? <Itinerary offer={it} /> : <p className="muted">Flight details are not available.</p>}
          <h3>Travelers</h3>
          <ul className="plain">{(b.passengers || []).map((p, i) => <li key={i}>{[p.title && p.title.charAt(0).toUpperCase() + p.title.slice(1), p.givenName, p.familyName].filter(Boolean).join(' ')}</li>)}</ul>
          {b.contactEmail && <p className="muted small">Confirmation sent to {b.contactEmail}</p>}
        </div>
        <div className="panel">
          <h2>Receipt</h2>
          <PriceBreakdown flightCents={b.breakdown.flightCents} bookingFeeCents={b.breakdown.bookingFeeCents} extras={b.extras || []} totalCents={b.breakdown.totalCents} currency={b.currency} />
          <p className="muted small">Paid {b.createdAt ? dateOf(b.createdAt.slice(0, 10), { year: true }) : ''}{b.cardLabel ? ` with ${b.cardLabel}` : ''}</p>
        </div>
      </div>
      <div className="trip-actions no-print">
        {printable && <button className="btn btn-ghost" onClick={() => window.print()}>Print itinerary</button>}
        {!cancelled && !quote && <button className="btn btn-ghost" disabled={busy} onClick={ask}>Cancel this trip</button>}
        <Link className="btn btn-ghost" to="/contact">Need help?</Link>
      </div>
      {err && <Alert>{friendly(err)}</Alert>}
      {quote && (
        <div className="panel cancel-box no-print" role="region" aria-label="Cancel trip">
          <h2>Cancel this trip?</h2>
          {quote.refundCents > 0 ? (
            <>
              <p>The airline refund comes first: it returns <strong>{moneyExact(quote.airlineRefundCents ?? quote.refundCents, b.currency)}</strong>. Triprite refunds you <strong>{moneyExact(quote.refundCents, b.currency)}</strong> to your card.</p>
              {quote.creditOnly && <p className="muted">This airline returns credit, not cash. We will contact you.</p>}
            </>
          ) : (
            <p>The airline does not refund this fare, so there is nothing to send back to your card. Cancelling will release the ticket and it cannot be undone.</p>
          )}
          <div className="trip-actions">
            <button className="btn" disabled={busy} onClick={confirm}>{busy ? 'Cancelling...' : 'Yes, cancel my trip'}</button>
            <button className="btn btn-ghost" disabled={busy} onClick={() => setQuote(null)}>Keep my trip</button>
          </div>
        </div>
      )}
    </div>
  )
}
