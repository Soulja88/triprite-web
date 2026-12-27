import { asset } from '../lib/asset.js'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import SearchCard from '../components/SearchCard.jsx'
import { Cloud, SearchIcon, CardIcon, BagIcon } from '../components/Icons.jsx'
import { usePageMeta } from '../lib/meta.js'

const DESTS = [
  { city: 'Las Vegas', code: 'LAS', note: 'Nevada, USA', bg: 'linear-gradient(160deg,#e8803a,#f7c26b)' },
  { city: 'New York', code: 'JFK', note: 'New York, USA', bg: 'linear-gradient(160deg,#3c58c9,#7aa4f0)' },
  { city: 'Miami', code: 'MIA', note: 'Florida, USA', bg: 'linear-gradient(160deg,#1597a5,#6fe0cf)' },
  { city: 'London', code: 'LHR', note: 'United Kingdom', bg: 'linear-gradient(160deg,#6a5be8,#f6a9c8)' },
  { city: 'Paris', code: 'CDG', note: 'France', bg: 'linear-gradient(160deg,#ee7b5b,#f7b8a0)' },
  { city: 'Tokyo', code: 'NRT', note: 'Japan', bg: 'linear-gradient(160deg,#c23a6a,#f08fb0)' },
]
const FULL = { LAS: 'Las Vegas (LAS)', JFK: 'New York (JFK)', MIA: 'Miami (MIA)', LHR: 'London (Heathrow) (LHR)', CDG: 'Paris (CDG)', NRT: 'Tokyo (Narita) (NRT)' }

export default function Home() {
  usePageMeta('', 'Search and book flights with Triprite. One clear price, a few taps, and you are on your way.')
  const [to, setTo] = useState('')
  const searchRef = useRef(null)

  function pick(code) {
    setTo(FULL[code])
    searchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setTimeout(() => searchRef.current?.querySelector('input[id$="-date"]')?.focus({ preventScroll: true }), 400)
  }

  return (
    <>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <Cloud style={{ left: '4%', top: 150, width: 200 }} />
          <Cloud style={{ right: '5%', top: 56, width: 150 }} />
        </div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>Find your next<br />great fare.</h1>
            <p className="hero-lead">Search flights from airlines you know, see one clear price, and book in a few taps.</p>
          </div>
          <img className="hero-mascot" src={asset('images/mascot-point.webp')} alt="" width="340" height="430" />
        </div>
        <div className="container search-wrap" ref={searchRef}>
          <SearchCard to={to} setTo={setTo} />
        </div>
      </section>

      <section className="section after-search">
        <div className="container">
          <div className="section-head">
            <h2>Where to next?</h2>
            <p>Pick a place to start your search. You choose the dates.</p>
          </div>
          <div className="dest-grid">
            {DESTS.map((d) => (
              <button key={d.code} className="dest" style={{ background: d.bg }} onClick={() => pick(d.code)} aria-label={`Search flights to ${d.city}`}>
                <span className="sun" aria-hidden="true" /><span className="hill" aria-hidden="true" />
                <strong>{d.city}</strong><small>{d.note}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <h2>Travel booking without the hassle</h2>
          </div>
          <div className="grid-3">
            <div className="card"><div className="icon-tile"><SearchIcon /></div><h3>Search in seconds</h3><p>Pick where you are going and when, and see real flights from airlines you know, sorted by cheapest or fastest.</p></div>
            <div className="card"><div className="icon-tile"><CardIcon /></div><h3>One clear price</h3><p>You see the full total before you pay. Pay securely by card, and keep every detail of your flight in one place.</p></div>
            <div className="card"><div className="icon-tile"><BagIcon /></div><h3>All your trips, together</h3><p>Your bookings are saved to your account, so your confirmation and flight details are never more than a tap away.</p></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container band-inner">
          <div className="band-copy">
            <h2>Ready when you are.</h2>
            <p>Search. Book. Go. It takes a few minutes from first search to confirmed seat.</p>
            <Link to="/how-it-works" className="btn btn-light">See how it works</Link>
          </div>
          <img src={asset('images/mascot-sit.webp')} alt="" width="180" height="290" />
        </div>
      </section>
    </>
  )
}
