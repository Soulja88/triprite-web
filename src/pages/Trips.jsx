import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'
import { api, post, friendly } from '../lib/api.js'
import { Alert, Spinner } from '../components/Bits.jsx'
import TripView from '../components/TripView.jsx'
import { dateOf, money, timeOf } from '../lib/format.js'
import { asset } from '../lib/asset.js'

function Row({ b }) {
  const it = b.itinerary
  return (
    <Link className="trip-row" to={`/trips/${encodeURIComponent(b.orderId)}`}>
      <div>
        <strong>{it ? `${it.origin} to ${it.destination}` : 'Trip'}</strong>
        <span className="muted small">{it ? `${dateOf(it.departingLocal.slice(0, 10), { year: true })} · ${timeOf(it.departingLocal)} · ${it.airline}` : ''}</span>
      </div>
      <div className="trip-row-end">
        {b.cancelled ? <span className="chip">Cancelled</span> : <span className="chip chip-good">{b.bookingReference}</span>}
        <span className="small">{money(b.totalCents, b.currency)}</span>
      </div>
    </Link>
  )
}

export function Trips() {
  usePageMeta('My trips', 'See your upcoming and past Triprite trips.', { noindex: true })
  const [list, setList] = useState(null)
  const [err, setErr] = useState(null)
  const [tab, setTab] = useState('upcoming')
  useEffect(() => { api('/v1/bookings').then((r) => setList(r.bookings)).catch(setErr) }, [])

  if (err && err.status === 401) {
    return (
      <div className="container page-body narrow center">
        <img src={asset('images/mascot-pin.webp')} alt="" width="130" height="205" />
        <h1>My trips</h1>
        <p className="muted">Sign in to see your trips. Booked without an account? Find your booking with the reference from your email.</p>
        <div className="trip-actions center"><Link className="btn" to="/account/sign-in?next=/trips">Sign in</Link><Link className="btn btn-ghost" to="/trips/find">Find my booking</Link></div>
      </div>
    )
  }
  const now = new Date().toISOString()
  const up = (list || []).filter((b) => !b.cancelled && (b.departsAt || '') >= now)
  const past = (list || []).filter((b) => !(!b.cancelled && (b.departsAt || '') >= now))
  const shown = tab === 'upcoming' ? up : past
  return (
    <div className="container page-body narrow-wide">
      <h1 className="page-title">My trips</h1>
      {err && <Alert>{friendly(err)}</Alert>}
      {!list && !err && <p className="muted"><Spinner /> Loading your trips...</p>}
      {list && (
        <>
          <div className="tabs" role="tablist">
            {['upcoming', 'past'].map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'upcoming' ? `Upcoming (${up.length})` : `Past and cancelled (${past.length})`}</button>)}
          </div>
          {shown.length === 0 && <div className="state-box"><p className="muted">{tab === 'upcoming' ? 'No upcoming trips yet.' : 'Nothing here yet.'}</p>{tab === 'upcoming' && <Link className="btn" to="/">Search flights</Link>}</div>}
          <div className="trip-list">{shown.map((b) => <Row key={b.orderId} b={b} />)}</div>
        </>
      )}
    </div>
  )
}

export function TripDetail() {
  usePageMeta('Trip details', 'Your Triprite trip.', { noindex: true })
  const { id } = useParams()
  const [b, setB] = useState(null)
  const [err, setErr] = useState(null)
  useEffect(() => { api(`/v1/bookings/${encodeURIComponent(id)}`).then(setB).catch(setErr) }, [id])
  return (
    <div className="container page-body">
      <p className="eyebrow"><Link to="/trips">My trips</Link> / Trip</p>
      {err && <Alert>{err.status === 404 || err.status === 401 ? 'We could not find that trip on this account.' : friendly(err)} <Link to="/trips/find">Find my booking</Link></Alert>}
      {!b && !err && <p className="muted"><Spinner /> Loading...</p>}
      {b && <TripView booking={b} onChanged={setB} printable />}
    </div>
  )
}

export function FindBooking() {
  usePageMeta('Find my booking', 'Look up a booking with your reference and last name.', { noindex: true })
  const nav = useNavigate()
  const [ref, setRef] = useState('')
  const [last, setLast] = useState('')
  const [err, setErr] = useState(null)
  const [busy, setBusy] = useState(false)
  async function go(e) {
    e.preventDefault(); setErr(null)
    if (ref.trim().length < 5 || !last.trim()) { setErr({ code: 'not_found' }); return }
    setBusy(true)
    try { const r = await post('/v1/bookings/find', { reference: ref.trim(), lastName: last.trim() }); nav(`/trips/${encodeURIComponent(r.booking.orderId)}`) } catch (e2) { setErr(e2) } finally { setBusy(false) }
  }
  return (
    <div className="container page-body narrow">
      <h1 className="page-title">Find my booking</h1>
      <p className="muted">No account needed. Enter the 6-character booking reference from your confirmation email and the last name of any traveler.</p>
      <form className="panel form-panel" onSubmit={go} noValidate>
        {err && <Alert>{friendly(err)}</Alert>}
        <div className="field"><label htmlFor="ref">Booking reference</label><input id="ref" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} maxLength={8} autoComplete="off" /></div>
        <div className="field"><label htmlFor="ln">Last name</label><input id="ln" value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" /></div>
        <button className="btn btn-block" disabled={busy}>{busy ? 'Looking...' : 'Find my trip'}</button>
      </form>
    </div>
  )
}
