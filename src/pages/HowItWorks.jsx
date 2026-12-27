import { asset } from '../lib/asset.js'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'

const STEPS = [
  ['1', 'Search', 'Enter where you are flying from and to, your dates and how many travelers. We show real flights from airlines, sorted by cheapest or fastest, with nearby days so you can spot a cheaper one.'],
  ['2', 'Choose and check', 'Open a flight to see times, stops, baggage and whether the fare is refundable. Add seats and bags if you want them. Your total, with every fee, is shown before you pay.'],
  ['3', 'Pay and go', 'Enter traveler details exactly as they appear on the ID, pay securely by card, and get your booking reference. Your trip is saved so you can find it any time.'],
]

export default function HowItWorks() {
  usePageMeta('How it works', 'Search, choose and pay in three steps. See how booking a flight with Triprite works.')
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title">How Triprite works</h1>
          <p>Three steps from first search to confirmed seat.</p>
          <img src={asset('images/mascot-map.webp')} alt="" width="165" height="260" />
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <div className="grid-3">
            {STEPS.map(([n, t, d]) => (
              <div className="card" key={n}><div className="step-num" aria-hidden="true">{n}</div><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
          <div className="prose" style={{ marginTop: 56 }}>
            <h2>What is in the price</h2>
            <p>The price you see is the total for the flight: the airline fare and taxes, plus a Triprite booking fee. Seats and bags you add are shown as separate lines. There are no extra charges added after this step.</p>
            <h2>Who flies you</h2>
            <p>Your flight is operated by the airline named on your booking. Triprite helps you search, book and keep track of your trip. The airline's fare rules decide what can be changed or refunded, and we show them before you pay.</p>
            <p style={{ marginTop: 24 }}><Link className="btn" to="/">Start a search</Link></p>
          </div>
        </div>
      </div>
    </>
  )
}
