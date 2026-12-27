import { asset } from '../lib/asset.js'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'

export default function About() {
  usePageMeta('About', 'Triprite is a new way to search and book flights, built around one clear price.')
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title">About Triprite</h1>
          <p>A simpler way to find and book your next flight.</p>
          <img src={asset('images/mascot-walk.webp')} alt="" width="205" height="260" />
        </div>
      </section>
      <div className="page-body">
        <div className="container">
          <div className="prose">
            <h2>What we are building</h2>
            <p>Triprite is a flight booking service for people who want to search, compare and book without surprises. We show real flights from airlines, one clear total price, and keep your trips together in one place.</p>
            <h2>What we care about</h2>
            <ul>
              <li><strong>Clear prices.</strong> The total, with every fee, is on screen before you pay.</li>
              <li><strong>Plain language.</strong> Fare rules and baggage in words you can read quickly.</li>
              <li><strong>Secure payments.</strong> Card payments are handled by Stripe. We never store your card number.</li>
            </ul>
            <h2>Where we are now</h2>
            <p>Triprite is launching on the web, with an iPhone app on the way. Want to talk to us? Visit the <Link to="/contact">contact page</Link>.</p>
          </div>
        </div>
      </div>
    </>
  )
}
