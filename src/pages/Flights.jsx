import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'
import { post, friendly, ApiError } from '../lib/api.js'
import { addDays, dateOf, money, todayLocal } from '../lib/format.js'
import { saveTrip } from '../lib/trip.js'
import FlightCard from '../components/FlightCard.jsx'
import { Alert, Spinner } from '../components/Bits.jsx'
import { asset } from '../lib/asset.js'

const IATA = /^[A-Z]{3}$/

export default function Flights() {
  usePageMeta('Flight results', 'Compare flights and book with one clear total.', { noindex: true })
  const [q] = useSearchParams()
  const nav = useNavigate()
  const from = (q.get('from') || '').toUpperCase()
  const to = (q.get('to') || '').toUpperCase()
  const date = q.get('date') || ''
  const adults = Math.min(9, Math.max(1, Number(q.get('adults')) || 1))
  const wantsReturn = !!q.get('return')
  const valid = IATA.test(from) && IATA.test(to) && /^\d{4}-\d\d-\d\d$/.test(date) && from !== to

  const [state, setState] = useState({ status: 'loading', offers: [], error: null })
  const [sort, setSort] = useState('cheapest')
  const [nonstop, setNonstop] = useState(false)
  const [airline, setAirline] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [tries, setTries] = useState(0)
  const [near, setNear] = useState({})

  useEffect(() => {
    if (!valid) return undefined
    const ctl = new AbortController()
    setState({ status: 'loading', offers: [], error: null })
    post('/v1/flights/search', { origin: from, destination: to, departureDate: date, adults }, { retry: true, signal: ctl.signal })
      .then((r) => setState({ status: 'done', offers: r.offers || [], error: null }))
      .catch((e) => { if (e?.name !== 'AbortError') setState({ status: 'error', offers: [], error: e }) })
    return () => ctl.abort()
  }, [valid, from, to, date, adults, tries])

  // Cheapest price on nearby days, filled in quietly after the main results show (searches are rate limited, so only 4).
  useEffect(() => {
    if (!valid || state.status !== 'done') return undefined
    let dead = false
    setNear({})
    ;(async () => {
      for (const off of [-2, -1, 1, 2]) {
        const d = addDays(date, off)
        if (d < todayLocal()) continue
        try {
          const r = await post('/v1/flights/search', { origin: from, destination: to, departureDate: d, adults }, { retry: true })
          const min = Math.min(...(r.offers || []).map((o) => o.totalCents))
          if (!dead) setNear((n) => ({ ...n, [d]: Number.isFinite(min) ? min : null }))
        } catch (e) { if (dead || (e instanceof ApiError && e.code === 'rate_limited')) return }
      }
    })()
    return () => { dead = true }
  }, [valid, state.status, from, to, date, adults])

  const airlines = useMemo(() => [...new Set(state.offers.map((o) => o.airline))].sort(), [state.offers])
  const shown = useMemo(() => {
    let list = state.offers.filter((o) => (!nonstop || o.stops === 0) && (!airline || o.airline === airline) && (!maxPrice || o.totalCents <= Number(maxPrice) * 100))
    list = [...list].sort((a, b) => (sort === 'fastest' ? a.durationMinutes - b.durationMinutes || a.totalCents - b.totalCents : a.totalCents - b.totalCents || a.durationMinutes - b.durationMinutes))
    return list
  }, [state.offers, nonstop, airline, maxPrice, sort])
  const cheapestId = useMemo(() => [...state.offers].sort((a, b) => a.totalCents - b.totalCents)[0]?.offerId, [state.offers])
  const fastestId = useMemo(() => [...state.offers].sort((a, b) => a.durationMinutes - b.durationMinutes)[0]?.offerId, [state.offers])

  const goDate = (d) => { const n = new URLSearchParams(q); n.set('date', d); n.delete('return'); nav(`/flights?${n}`) }
  const choose = (offer) => { saveTrip({ offer, search: { from, to, date, adults } }); nav(`/flights/details?offer=${encodeURIComponent(offer.offerId)}`) }

  if (!valid) {
    return (
      <div className="upcoming">
        <img src={asset('images/mascot-map.webp')} alt="" width="165" height="260" />
        <h1>Let us start a search</h1>
        <p>We need two different airports and a date to find flights.</p>
        <Link className="btn" to="/">Back to search</Link>
      </div>
    )
  }

  const days = [-2, -1, 0, 1, 2].map((n) => addDays(date, n))
  return (
    <div className="results-page">
      <div className="results-head">
        <div className="container">
          <p className="eyebrow"><Link to="/">Search</Link> / Results</p>
          <h1>{from} to {to}</h1>
          <p className="muted-on-dark">{dateOf(date, { year: true })} · {adults} adult{adults > 1 ? 's' : ''} · one way</p>
        </div>
      </div>
      <div className="container results-body">
        {wantsReturn && <Alert tone="info">Round trips are coming soon. These are one-way flights for {dateOf(date)}. You can search the return flight separately.</Alert>}
        <div className="date-strip" role="group" aria-label="Nearby dates">
          {days.map((d) => (
            <button key={d} className={`date-chip${d === date ? ' on' : ''}`} disabled={d < todayLocal()} aria-pressed={d === date} onClick={() => goDate(d)}>
              <span>{dateOf(d, { weekday: true })}</span>
              <strong>{d === date ? (state.status === 'done' && cheapestId ? money(state.offers.find((o) => o.offerId === cheapestId).totalCents) : '...') : near[d] ? money(near[d]) : near[d] === null ? 'No flights' : '...'}</strong>
            </button>
          ))}
        </div>

        {state.status === 'loading' && (
          <div className="skeletons" aria-busy="true" aria-live="polite">
            <p className="muted"><Spinner label="Searching" /> Searching airlines for the best fares...</p>
            {[0, 1, 2].map((i) => <div key={i} className="skeleton" />)}
          </div>
        )}

        {state.status === 'error' && (
          <div className="state-box">
            <Alert>{state.error?.code === 'invalid_search' ? friendly(state.error) : state.error?.code === 'network' ? 'We could not reach Triprite. This can take up to a minute if we have been quiet. Please try again.' : friendly(state.error)}</Alert>
            <button className="btn" onClick={() => setTries((n) => n + 1)}>Try again</button>
          </div>
        )}

        {state.status === 'done' && state.offers.length === 0 && (
          <div className="state-box">
            <h2>No flights found</h2>
            <p className="muted">There are no flights from {from} to {to} on {dateOf(date)}. Try a nearby day above, or a different airport.</p>
          </div>
        )}

        {state.status === 'done' && state.offers.length > 0 && (
          <div className="results-grid">
            <details className="filters" aria-label="Sort and filter" open={typeof window === 'undefined' || window.matchMedia('(min-width: 981px)').matches}>
              <summary>Sort and filter</summary>
              <div className="field"><label htmlFor="sort">Sort by</label>
                <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}><option value="cheapest">Cheapest first</option><option value="fastest">Fastest first</option></select></div>
              <label className="check"><input type="checkbox" checked={nonstop} onChange={(e) => setNonstop(e.target.checked)} /> Nonstop only</label>
              <div className="field"><label htmlFor="airline">Airline</label>
                <select id="airline" value={airline} onChange={(e) => setAirline(e.target.value)}><option value="">All airlines</option>{airlines.map((a) => <option key={a}>{a}</option>)}</select></div>
              <div className="field"><label htmlFor="maxp">Highest price (USD)</label>
                <input id="maxp" inputMode="numeric" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value.replace(/\D/g, ''))} placeholder="No limit" /></div>
              {(nonstop || airline || maxPrice) && <button className="btn btn-ghost btn-small" onClick={() => { setNonstop(false); setAirline(''); setMaxPrice('') }}>Clear filters</button>}
            </details>
            <section aria-label="Flights" aria-live="polite">
              <p className="muted small count">{shown.length} of {state.offers.length} flights. Every price is the full total, with taxes and fees.</p>
              {shown.length === 0 && <div className="state-box"><p>No flights match your filters.</p></div>}
              {shown.map((o) => <FlightCard key={o.offerId} offer={o} onChoose={choose} cheapest={o.offerId === cheapestId} fastest={o.offerId === fastestId} />)}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
