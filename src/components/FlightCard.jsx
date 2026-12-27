import { Route } from './Bits.jsx'
import { money } from '../lib/format.js'

export default function FlightCard({ offer, onChoose, cheapest, fastest }) {
  return (
    <article className="flight-card">
      <div className="fc-main">
        <div className="fc-airline">
          <strong>{offer.airline}</strong>
          {offer.flightNumber && <span className="muted small">{offer.flightNumber}</span>}
          {cheapest && <span className="chip chip-good">Cheapest</span>}
          {fastest && !cheapest && <span className="chip">Fastest</span>}
        </div>
        <Route offer={offer} />
        <p className="muted small">{offer.refundable ? 'Refundable' : 'Non-refundable'}{offer.includedBags?.checked ? ' · checked bag included' : ''}</p>
      </div>
      <div className="fc-price">
        <strong>{money(offer.totalCents, offer.currency)}</strong>
        <span className="muted small">total, taxes and fees included</span>
        <button className="btn" onClick={() => onChoose(offer)} aria-label={`Select ${offer.airline} flight for ${money(offer.totalCents, offer.currency)}`}>Select</button>
      </div>
    </article>
  )
}
