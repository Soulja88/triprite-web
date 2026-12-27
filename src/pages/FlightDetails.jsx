import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'
import { api, friendly, ApiError } from '../lib/api.js'
import { loadTrip, saveTrip } from '../lib/trip.js'
import { Alert, Itinerary, PriceBreakdown, Spinner } from '../components/Bits.jsx'
import { moneyExact } from '../lib/format.js'

export default function FlightDetails() {
  usePageMeta('Flight details', 'Review your flight before you book.', { noindex: true })
  const [q] = useSearchParams()
  const nav = useNavigate()
  const id = q.get('offer')
  const saved = loadTrip()
  const [offer, setOffer] = useState(saved?.offer?.offerId === id ? saved.offer : null)
  const [state, setState] = useState('checking')
  const [change, setChange] = useState(null)
  const [err, setErr] = useState(null)
  const [open, setOpen] = useState(true)
  useEffect(() => { api('/v1/config').then((c) => setOpen(c.bookingOpen !== false)).catch(() => {}) }, [])

  // Ask the server for the live price before the traveler commits, so the total never changes after they pay.
  useEffect(() => {
    if (!id) return
    let dead = false
    api(`/v1/flights/offers/${encodeURIComponent(id)}`)
      .then((o) => { if (!dead) { setOffer(o); saveTrip({ ...(loadTrip() || {}), offer: o }); setState('ready') } })
      .catch((e) => {
        if (dead) return
        if (e instanceof ApiError && e.code === 'price_changed') { setChange(e.data.newTotalCents); setState('changed'); return }
        setErr(e); setState(e.code === 'offer_expired' ? 'expired' : 'error')
      })
    return () => { dead = true }
  }, [id])

  const accept = async () => { // reload the offer at its new price, which becomes the price to pay
    setState('checking')
    try { const o = await api(`/v1/flights/offers/${encodeURIComponent(id)}`); setOffer(o); saveTrip({ ...(loadTrip() || {}), offer: o }); setState('ready'); setChange(null) } catch (e) { setErr(e); setState('error') }
  }

  if (!id || (!offer && state !== 'checking')) {
    return <div className="container page-body narrow"><h1>We lost your flight</h1><p className="muted">This can happen if the page was open for a while.</p><Link className="btn" to="/">Search again</Link></div>
  }
  const search = saved?.search
  return (
    <div className="container page-body">
      <p className="eyebrow"><Link to={search ? `/flights?from=${search.from}&to=${search.to}&date=${search.date}&adults=${search.adults}` : '/'}>Back to results</Link></p>
      <h1 className="page-title">Your flight</h1>
      {state === 'checking' && !offer && <p className="muted"><Spinner /> Checking the latest price...</p>}
      {!open && <Alert tone="warn">New bookings are paused for a short while while we fix something. You can still look at flights. Please check back soon. Your existing trips are not affected.</Alert>}
      {state === 'expired' && <Alert>{friendly(err)} <Link to="/">Search again</Link></Alert>}
      {state === 'error' && <Alert>{friendly(err)}</Alert>}
      {state === 'changed' && (
        <Alert tone="warn">The airline changed this price to <strong>{moneyExact(change)}</strong>. <button className="linklike" onClick={accept}>Continue with the new price</button> or <Link to="/">search again</Link>.</Alert>
      )}
      {offer && (
        <div className="two-col wide-left">
          <div className="panel"><Itinerary offer={offer} /></div>
          <div className="panel sticky">
            <h2>Price</h2>
            <PriceBreakdown flightCents={offer.totalCents - (offer.bookingFeeCents || 0)} bookingFeeCents={offer.bookingFeeCents || 0} totalCents={offer.totalCents} currency={offer.currency} note="Seats and bags are optional and added at checkout." />
            <button className="btn btn-block" disabled={state !== 'ready' || !open} onClick={() => nav('/checkout')}>Continue to travelers</button>
            <p className="muted small">The fare is held while you check out. If the airline changes it, we show you before you pay.</p>
          </div>
        </div>
      )}
    </div>
  )
}
