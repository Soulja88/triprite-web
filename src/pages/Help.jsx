import { asset } from '../lib/asset.js'
import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'

const GROUPS = [
  ['Booking', [
    ['What does the price include?', 'The total shows the airline fare and taxes plus the Triprite booking fee. You see it in full before you pay.'],
    ['How do I pay?', 'You pay the full amount by credit or debit card at checkout. Card details go straight to our payment provider, Stripe, and are never stored by Triprite.'],
    ['Do I need an account to book?', 'No. You can book as a guest. An account lets you see all your trips in one place and manage them later.'],
    ['What names do I enter?', 'Enter each traveler\u2019s name exactly as it appears on the passport or ID they will travel with. Airlines may charge to correct a name or refuse boarding if it does not match.'],
    ['Why did my price change or a fare disappear?', 'Airlines update fares all day. If a fare changes or expires while you are booking, we tell you and show the latest options. You are only charged after the airline confirms your ticket.'],
  ]],
  ['After you book', [
    ['When do I get my confirmation?', 'Your booking reference appears on screen as soon as the airline confirms your ticket, and we email the details to the address you gave.'],
    ['Where can I find my trip?', 'Sign in and open My trips. If you booked as a guest, use your booking reference and last name.'],
    ['Can I cancel or change my trip?', 'It depends on the fare. Each flight shows whether it is refundable, and the airline\u2019s rules decide what you get back. Our Refunds and cancellations page explains how it works.'],
    ['What about baggage?', 'Each flight shows what baggage is included. You can add bags during booking, and the price is shown before you pay.'],
  ]],
]

export default function Help() {
  usePageMeta('Help and FAQ', 'Answers about booking, paying, cancelling and baggage with Triprite.')
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1 className="page-title">Help and FAQ</h1>
          <p>Quick answers about booking with Triprite.</p>
          <img src={asset('images/mascot-megaphone.webp')} alt="" width="160" height="260" />
        </div>
      </section>
      <div className="page-body">
        <div className="container faq" style={{ maxWidth: 820 }}>
          {GROUPS.map(([title, items]) => (
            <section key={title}>
              <h2>{title}</h2>
              {items.map(([q, a]) => (
                <details key={q}><summary>{q}</summary><p>{a}</p></details>
              ))}
            </section>
          ))}
          <p style={{ marginTop: 40 }}>Still stuck? <Link to="/contact">Contact us</Link> and we will help.</p>
        </div>
      </div>
    </>
  )
}
