import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'
import { api, post, friendly, ApiError } from '../lib/api.js'
import { loadTrip, clearTrip } from '../lib/trip.js'
import { moneyExact, newKey } from '../lib/format.js'
import { Alert, Itinerary, PriceBreakdown, Spinner } from '../components/Bits.jsx'
import PayBox from '../components/PayBox.jsx'
import { useAuth } from '../lib/auth.jsx'

const NAME = /^[A-Za-z][A-Za-z '\-.]{0,39}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const blank = () => ({ title: 'mr', givenName: '', familyName: '', bornOn: '', gender: 'm' })

function validate(pax, email, phone) {
  const errs = { pax: pax.map(() => ({})) }
  let any = false
  pax.forEach((p, i) => {
    if (!NAME.test(p.givenName.trim())) { errs.pax[i].givenName = 'Enter the first name exactly as on the passport or ID. Letters only.'; any = true }
    if (!NAME.test(p.familyName.trim())) { errs.pax[i].familyName = 'Enter the last name exactly as on the passport or ID. Letters only.'; any = true }
    const d = Date.parse(p.bornOn)
    if (!/^\d{4}-\d\d-\d\d$/.test(p.bornOn) || Number.isNaN(d) || d > Date.now() || p.bornOn < '1900-01-01') { errs.pax[i].bornOn = 'Enter a valid date of birth.'; any = true }
  })
  if (!EMAIL.test(email.trim())) { errs.email = 'Enter a valid email. Your confirmation is sent here.'; any = true }
  if (!/^\+\d{8,15}$/.test(phone.replace(/[\s()-]/g, ''))) { errs.phone = 'Enter a phone number with country code, for example +1 310 555 0100.'; any = true }
  return any ? errs : null
}

function SeatPicker({ offerId, value, onPick }) {
  const [maps, setMaps] = useState(null)
  const [err, setErr] = useState(false)
  useEffect(() => { api(`/v1/flights/offers/${encodeURIComponent(offerId)}/seat-maps`).then(setMaps).catch(() => setErr(true)) }, [offerId])
  if (err) return <p className="muted">Seat selection is not available for this flight. The airline will assign a seat.</p>
  if (!maps) return <p className="muted"><Spinner /> Loading the seat map...</p>
  const rows = maps[0]?.rows || []
  if (!rows.length) return <p className="muted">This airline does not offer seat selection online. A seat is assigned at check-in.</p>
  return (
    <div className="seatmap" role="group" aria-label="Seat map">
      {rows.map((r) => (
        <div className="seat-row" key={r.row}>
          <span className="seat-num">{r.row}</span>
          {r.seats.map((s, i) => s === null ? <span key={i} className="seat-gap" aria-hidden="true" /> : (
            <button key={s.designator} type="button" className={`seat${value?.designator === s.designator ? ' on' : ''}`} disabled={!s.available}
              aria-pressed={value?.designator === s.designator} aria-label={`Seat ${s.designator}${s.available ? `, ${moneyExact(s.priceCents)}` : ', taken'}`}
              onClick={() => onPick(value?.designator === s.designator ? null : s)}>{s.designator.replace(/^\d+/, '')}</button>
          ))}
        </div>
      ))}
      <p className="muted small">Gray seats are taken. Price shows when you tap a seat.</p>
    </div>
  )
}

export default function Checkout() {
  usePageMeta('Checkout', 'Enter traveler details and pay securely.', { noindex: true })
  const nav = useNavigate()
  const { user } = useAuth() || {}
  const trip = useMemo(() => loadTrip(), [])
  const offer = trip?.offer
  const adults = trip?.search?.adults || offer?.passengerIds?.length || 1
  const [cfg, setCfg] = useState(null)
  const [pax, setPax] = useState(() => Array.from({ length: adults }, blank))
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [errs, setErrs] = useState(null)
  const [bags, setBags] = useState([])
  const [bagPick, setBagPick] = useState({})
  const [seat, setSeat] = useState(null)
  const [showSeats, setShowSeats] = useState(false)
  const [step, setStep] = useState('details') // details -> pay
  const [intent, setIntent] = useState(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState(null)
  const [note, setNote] = useState('')
  const payRef = useRef(null)
  const idemKey = useRef(newKey())
  const single = adults === 1

  useEffect(() => { api('/v1/config').then(setCfg).catch(() => setCfg({ payments: 'mock' })) }, [])
  useEffect(() => { if (user?.email && !email) setEmail(user.email) }, [user]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (offer && single) api(`/v1/flights/offers/${encodeURIComponent(offer.offerId)}/bags`).then(setBags).catch(() => {}) }, [offer?.offerId, single]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (errs) setErrs(validate(pax, email, phone)) }, [pax, email, phone]) // eslint-disable-line react-hooks/exhaustive-deps

  const picked = useMemo(() => {
    const out = []
    bags.forEach((b) => { if (bagPick[b.id]) out.push({ id: b.id, label: b.title, priceCents: b.priceCents }) })
    if (seat) out.push({ id: seat.serviceId, label: `Seat ${seat.designator}`, priceCents: seat.priceCents })
    return out
  }, [bags, bagPick, seat])
  const extrasCents = picked.reduce((a, x) => a + x.priceCents, 0)
  const serviceIds = picked.map((x) => x.id)
  const flightCents = offer ? offer.totalCents - (offer.bookingFeeCents || 0) : 0
  const total = intent ? intent.totalCents : (offer?.totalCents || 0) + extrasCents

  if (!offer) {
    return <div className="container page-body narrow"><h1>Pick a flight first</h1><p className="muted">We need to know which flight you are booking.</p><Link className="btn" to="/">Search flights</Link></div>
  }

  const setP = (i, k, v) => setPax((a) => a.map((p, j) => (j === i ? { ...p, [k]: v } : p)))
  const fail = (e) => {
    const code = e?.code
    if (code === 'price_changed') setProblem({ text: `The airline changed the price to ${moneyExact(e.data?.newTotalCents)}. You were not charged.`, restart: true })
    else if (code === 'offer_expired' || code === 'checkout_changed') setProblem({ text: friendly(e), restart: true })
    else setProblem({ text: e instanceof ApiError ? friendly(e) : (e?.message || friendly(e)) })
  }

  async function toPayment(e) {
    e.preventDefault()
    setProblem(null)
    const v = validate(pax, email, phone)
    setErrs(v)
    if (v) { setTimeout(() => document.querySelector('[aria-invalid="true"]')?.focus(), 0); return }
    setBusy(true)
    try {
      const r = await post('/v1/checkout/intent', { offerId: offer.offerId, serviceIds }, { headers: { 'Idempotency-Key': idemKey.current } })
      setIntent(r); setStep('pay')
    } catch (er) { fail(er) } finally { setBusy(false) }
  }

  async function pay() {
    if (busy) return // double click protection, on top of the server's own
    setBusy(true); setProblem(null); setNote('')
    try {
      const res = await payRef.current.confirm()
      if (!res.ok) {
        setProblem({ text: res.code === 'validation' ? (res.message || 'Check your card details.') : friendly({ code: res.code }) })
        return
      }
      const passengers = pax.map((p, i) => ({
        passengerId: offer.passengerIds[i], title: p.title, givenName: p.givenName.trim(), familyName: p.familyName.trim(),
        bornOn: p.bornOn, gender: p.gender, email: email.trim(), phoneNumber: phone.replace(/[\s()-]/g, ''),
      }))
      // Same key on every retry, so a slow network or a second click can never buy two tickets.
      const r = await post('/v1/bookings', { offerId: offer.offerId, passengers, serviceIds, paymentIntentId: intent.intentId },
        { headers: { 'Idempotency-Key': `book-${idemKey.current}` }, retry: true })
      const b = r.booking || r
      clearTrip()
      nav(`/booked?id=${encodeURIComponent(b.orderId)}`, { replace: true, state: { booking: b } })
    } catch (er) {
      if (er.code === 'network') setNote('We lost the connection while booking. Do not pay again. Wait a moment and press the button once more, or check My trips.')
      fail(er)
    } finally { setBusy(false) }
  }

  const backToEdit = () => { setStep('details'); setIntent(null); idemKey.current = newKey(); setProblem(null) }
  const restart = () => { idemKey.current = newKey(); nav(`/flights/details?offer=${encodeURIComponent(offer.offerId)}`) }
  const E = errs || { pax: [] }

  return (
    <div className="container page-body">
      <p className="eyebrow"><Link to={`/flights/details?offer=${encodeURIComponent(offer.offerId)}`}>Back to flight</Link></p>
      <h1 className="page-title">Checkout</h1>
      <ol className="steps" aria-label="Steps"><li className={step === 'details' ? 'now' : 'done'}>Travelers</li><li className={step === 'pay' ? 'now' : ''}>Pay</li></ol>
      <div className="two-col wide-left">
        <div>
          {problem && (
            <Alert>{problem.text} {problem.restart && <button className="linklike" onClick={restart}>Review the flight again</button>}{note && <><br />{note}</>}</Alert>
          )}
          {step === 'details' ? (
            <form onSubmit={toPayment} noValidate>
              {pax.map((p, i) => (
                <fieldset className="panel form-panel" key={i}>
                  <legend>Traveler {i + 1}{i === 0 ? ' (adult)' : ' (adult)'}</legend>
                  <p className="muted small">Names must match the passport or government ID exactly. Airlines may charge to fix a mistake.</p>
                  <div className="form-grid">
                    <div className="field"><label htmlFor={`t${i}`}>Title</label>
                      <select id={`t${i}`} value={p.title} onChange={(e) => { setP(i, 'title', e.target.value); setP(i, 'gender', e.target.value === 'mr' ? 'm' : 'f') }}>
                        <option value="mr">Mr</option><option value="ms">Ms</option><option value="mrs">Mrs</option><option value="miss">Miss</option></select></div>
                    <div className="field"><label htmlFor={`g${i}`}>First name</label>
                      <input id={`g${i}`} autoComplete={i === 0 ? 'given-name' : 'off'} value={p.givenName} onChange={(e) => setP(i, 'givenName', e.target.value)} aria-invalid={!!E.pax[i]?.givenName || undefined} aria-describedby={`g${i}e`} />
                      <span id={`g${i}e`} className="field-error">{E.pax[i]?.givenName}</span></div>
                    <div className="field"><label htmlFor={`f${i}`}>Last name</label>
                      <input id={`f${i}`} autoComplete={i === 0 ? 'family-name' : 'off'} value={p.familyName} onChange={(e) => setP(i, 'familyName', e.target.value)} aria-invalid={!!E.pax[i]?.familyName || undefined} aria-describedby={`f${i}e`} />
                      <span id={`f${i}e`} className="field-error">{E.pax[i]?.familyName}</span></div>
                    <div className="field"><label htmlFor={`b${i}`}>Date of birth</label>
                      <input id={`b${i}`} type="date" autoComplete={i === 0 ? 'bday' : 'off'} max={new Date().toISOString().slice(0, 10)} value={p.bornOn} onChange={(e) => setP(i, 'bornOn', e.target.value)} aria-invalid={!!E.pax[i]?.bornOn || undefined} aria-describedby={`b${i}e`} />
                      <span id={`b${i}e`} className="field-error">{E.pax[i]?.bornOn}</span></div>
                  </div>
                </fieldset>
              ))}
              <fieldset className="panel form-panel">
                <legend>Contact details</legend>
                <p className="muted small">We email your confirmation here. The airline may use these to reach you about your flight.</p>
                <div className="form-grid">
                  <div className="field"><label htmlFor="em">Email</label>
                    <input id="em" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!E.email || undefined} aria-describedby="eme" /><span id="eme" className="field-error">{E.email}</span></div>
                  <div className="field"><label htmlFor="ph">Phone</label>
                    <input id="ph" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 310 555 0100" aria-invalid={!!E.phone || undefined} aria-describedby="phe" /><span id="phe" className="field-error">{E.phone}</span></div>
                </div>
              </fieldset>

              <fieldset className="panel form-panel">
                <legend>Extras (optional)</legend>
                {!single && <p className="muted">Seats and bags can be added with the airline after you book when you travel with more than one person.</p>}
                {single && bags.length === 0 && <p className="muted">Extra bags are not offered online for this flight.</p>}
                {single && bags.map((b) => (
                  <label className="check extra" key={b.id}><input type="checkbox" checked={!!bagPick[b.id]} onChange={(e) => setBagPick((m) => ({ ...m, [b.id]: e.target.checked }))} /> <span>{b.title}</span><strong>{moneyExact(b.priceCents)}</strong></label>
                ))}
                {single && (
                  <div className="extra-seat">
                    <button type="button" className="btn btn-ghost btn-small" aria-expanded={showSeats} onClick={() => setShowSeats((s) => !s)}>{seat ? `Seat ${seat.designator} (${moneyExact(seat.priceCents)}). Change` : 'Choose a seat'}</button>
                    {showSeats && <SeatPicker offerId={offer.offerId} value={seat} onPick={setSeat} />}
                  </div>
                )}
              </fieldset>
              <button className="btn btn-block" disabled={busy}>{busy ? 'One moment...' : 'Continue to payment'}</button>
            </form>
          ) : (
            <div className="panel">
              <h2>Pay securely</h2>
              <p className="muted">You will be charged <strong>{moneyExact(intent.totalCents)}</strong> once. Your card is only charged if the booking succeeds. If anything fails, nothing is taken.</p>
              <PayBox ref={payRef} mode={cfg?.payments === 'stripe' ? 'stripe' : 'mock'} publishableKey={cfg?.publishableKey} clientSecret={intent.clientSecret} />
              <button className="btn btn-block pay-btn" onClick={pay} disabled={busy} aria-busy={busy}>{busy ? 'Booking... please do not close this page' : `Pay ${moneyExact(intent.totalCents)}`}</button>
              <button className="linklike" onClick={backToEdit} disabled={busy}>Edit traveler details or extras</button>
              <p className="muted small">By paying you agree to our <Link to="/terms" target="_blank">Terms</Link> and <Link to="/refunds" target="_blank">Refund policy</Link>.</p>
            </div>
          )}
        </div>
        <aside className="panel sticky" aria-label="Order summary">
          <h2>Your trip</h2>
          <Itinerary offer={offer} />
          <hr />
          <PriceBreakdown flightCents={intent ? intent.flightCents : flightCents} bookingFeeCents={intent ? intent.bookingFeeCents : offer.bookingFeeCents} extras={intent ? intent.extras : picked} totalCents={total} currency={offer.currency} />
        </aside>
      </div>
    </div>
  )
}
