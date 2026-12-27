import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AIRPORTS, toCode } from '../lib/airports.js'
import { SearchIcon } from './Icons.jsx'

const today = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 10)
}

export default function SearchCard({ to, setTo }) {
  const nav = useNavigate()
  const id = useId()
  const [trip, setTrip] = useState('oneway')
  const [from, setFrom] = useState('')
  const [date, setDate] = useState('')
  const [back, setBack] = useState('')
  const [adults, setAdults] = useState('1')
  const [error, setError] = useState('')
  const [bad, setBad] = useState({})

  function submit(e) {
    e.preventDefault()
    const f = toCode(from)
    const t = toCode(to)
    const problems = {}
    let msg = ''
    if (!f) { problems.from = true; msg = 'Choose where you are flying from, for example Los Angeles (LAX).' }
    else if (!t) { problems.to = true; msg = 'Choose where you are flying to, for example Las Vegas (LAS).' }
    else if (f === t) { problems.to = true; msg = 'Your two airports are the same. Pick a different destination.' }
    else if (!date) { problems.date = true; msg = 'Pick a departure date.' }
    else if (date < today()) { problems.date = true; msg = 'The departure date is in the past.' }
    else if (trip === 'round' && !back) { problems.back = true; msg = 'Pick a return date.' }
    else if (trip === 'round' && back < date) { problems.back = true; msg = 'The return date is before the departure date.' }
    setBad(problems)
    setError(msg)
    if (msg) return
    const q = new URLSearchParams({ from: f, to: t, date, adults })
    if (trip === 'round') q.set('return', back)
    nav(`/flights?${q.toString()}`)
  }

  const list = `${id}-airports`
  return (
    <form className="search-card" onSubmit={submit} noValidate aria-label="Search flights">
      <div className="trip-toggle" role="radiogroup" aria-label="Trip type">
        <label><input type="radio" name="trip" value="oneway" checked={trip === 'oneway'} onChange={() => setTrip('oneway')} /><span>One way</span></label>
        <label><input type="radio" name="trip" value="round" checked={trip === 'round'} onChange={() => setTrip('round')} /><span>Round trip</span></label>
      </div>
      <div className="search-grid">
        <div className="field">
          <label htmlFor={`${id}-from`}>From</label>
          <input id={`${id}-from`} list={list} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="City or airport" autoComplete="off" aria-invalid={bad.from || undefined} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-to`}>To</label>
          <input id={`${id}-to`} list={list} value={to} onChange={(e) => setTo(e.target.value)} placeholder="City or airport" autoComplete="off" aria-invalid={bad.to || undefined} />
        </div>
        <div className="field">
          <label htmlFor={`${id}-adults`}>Travelers</label>
          <select id={`${id}-adults`} value={adults} onChange={(e) => setAdults(e.target.value)}>
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n} adult{n > 1 ? 's' : ''}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${id}-date`}>Departure</label>
          <input id={`${id}-date`} type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={bad.date || undefined} />
        </div>
        {trip === 'round' && (
          <div className="field">
            <label htmlFor={`${id}-back`}>Return</label>
            <input id={`${id}-back`} type="date" min={date || today()} value={back} onChange={(e) => setBack(e.target.value)} aria-invalid={bad.back || undefined} />
          </div>
        )}
        <datalist id={list}>
          {AIRPORTS.map((a) => <option key={a.code} value={a.label} />)}
        </datalist>
        <div className="search-actions">
          <button type="submit" className="btn"><SearchIcon width="20" height="20" />Search flights</button>
        </div>
        <p className="form-error" role="alert" aria-live="assertive">{error}</p>
      </div>
    </form>
  )
}
