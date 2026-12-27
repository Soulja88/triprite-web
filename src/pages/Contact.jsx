import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'

export default function Contact() {
  usePageMeta('Contact us', 'Get help with a Triprite booking or ask us a question.')
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title">Contact us</h1>
          <p>We are happy to help with your booking or any question.</p>
        </div>
      </section>
      <div className="page-body">
        <div className="container two-col">
          <div className="panel">
            <h2>Email us</h2>
            <p><a className="mail-link" href="mailto:support@triprite.com">support@triprite.com</a></p>
            <p>If you are writing about a booking, include your booking reference and the last name of the traveler so we can find it quickly.</p>
          </div>
          <div className="panel">
            <h2>Before you write</h2>
            <p>Many answers are in our <Link to="/help">Help and FAQ</Link>: changes, cancellations, baggage and payment.</p>
            <p>For changes to a flight that has already been booked, the airline's fare rules apply, so have your booking reference ready.</p>
          </div>
        </div>
      </div>
    </>
  )
}
