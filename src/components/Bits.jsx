import { moneyExact, timeOf, dateOf, duration, stopsText } from '../lib/format.js'

export function Alert({ children, tone = 'error', ...rest }) {
  return <div className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'} {...rest}>{children}</div>
}

export function Spinner({ label = 'Loading' }) {
  return <span className="spinner" role="status" aria-label={label} />
}

// The route line used on result cards, details and confirmations.
export function Route({ offer }) {
  return (
    <div className="route">
      <div className="route-end">
        <strong>{timeOf(offer.departingLocal)}</strong>
        <span>{offer.origin}</span>
      </div>
      <div className="route-mid" aria-label={`${duration(offer.durationMinutes)}, ${stopsText(offer.stops)}`}>
        <small>{duration(offer.durationMinutes)}</small>
        <span className="route-line" aria-hidden="true" />
        <small className={offer.stops === 0 ? 'nonstop' : ''}>{stopsText(offer.stops, offer.stopAirports)}</small>
      </div>
      <div className="route-end">
        <strong>{timeOf(offer.arrivingLocal)}</strong>
        <span>{offer.destination}</span>
      </div>
    </div>
  )
}

export function Itinerary({ offer }) {
  const next = offer.arrivingLocal?.slice(0, 10) !== offer.departingLocal?.slice(0, 10)
  return (
    <div className="itinerary">
      <div className="it-head">
        <strong>{offer.airline}</strong>
        {offer.flightNumber && <span className="chip">{offer.flightNumber}</span>}
        <span className="muted">{dateOf(offer.departingLocal?.slice(0, 10), { year: true })}</span>
      </div>
      <Route offer={offer} />
      {next && <p className="muted small">Arrives {dateOf(offer.arrivingLocal.slice(0, 10))}</p>}
      <ul className="facts">
        <li>{offer.includedBags?.carryOn ? 'Carry-on bag included' : 'Carry-on bag: check with the airline'}</li>
        <li>{offer.includedBags?.checked ? `${offer.includedBags.checked} checked bag${offer.includedBags.checked > 1 ? 's' : ''} included` : 'No checked bag included'}</li>
        <li>{offer.refundable ? 'Refundable before departure' : 'Not refundable. Changes depend on the airline.'}</li>
        {offer.aircraft && <li>Aircraft: {offer.aircraft}</li>}
      </ul>
    </div>
  )
}

// One line per cost. The total is the number charged, to the cent.
export function PriceBreakdown({ flightCents, extras = [], bookingFeeCents, totalCents, currency = 'USD', note }) {
  const bits = []
  return (
    <dl className="breakdown">
      <div><dt>Flight (fare and taxes)</dt><dd>{moneyExact(flightCents, currency)}</dd></div>
      {extras.map((x, i) => <div key={i}><dt>{x.label}</dt><dd>{moneyExact(x.priceCents, currency)}</dd></div>)}
      {bookingFeeCents > 0 && <div><dt>Triprite booking fee</dt><dd>{moneyExact(bookingFeeCents, currency)}</dd></div>}
      <div className="total"><dt>Total</dt><dd>{moneyExact(totalCents, currency)}</dd></div>
      {note && <p className="muted small">{note}</p>}
      {bits}
    </dl>
  )
}
