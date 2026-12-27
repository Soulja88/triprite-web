import LegalPage, { Fill } from '../components/LegalPage.jsx'

export default function Terms() {
  return (
    <LegalPage title="Terms of use" description="The terms for using the Triprite website and booking flights through Triprite.">
      <p>These terms explain how you can use the Triprite website and book flights through it. By using the site or making a booking, you agree to them.</p>
      <h2>Who we are</h2>
      <p>Triprite is operated by <Fill>legal business name</Fill>, <Fill>business address</Fill>. You can reach us at <Fill>support email</Fill>.</p>
      <h2>What Triprite does</h2>
      <p>Triprite lets you search flights, book tickets with airlines, and manage your bookings. We arrange your booking with the airline. The airline, not Triprite, operates the flight. <Fill>Lawyer to confirm how Triprite is described: seller, agent or other.</Fill></p>
      <h2>Prices and fees</h2>
      <p>The total price shown before you pay includes the airline fare, taxes and the Triprite booking fee. Seats and bags you add are shown separately. Fares are not held until booking is complete and can change or expire before then.</p>
      <h2>Making a booking</h2>
      <ul>
        <li>You must be at least 18 to book, and you must give accurate information.</li>
        <li>Names must match the travel documents exactly. Correcting a name later may cost money or may not be possible.</li>
        <li>A booking is confirmed when you receive a booking reference. We take payment only when the airline confirms the ticket.</li>
      </ul>
      <h2>Changes, cancellations and refunds</h2>
      <p>Airline fare rules decide whether a ticket can be changed or refunded. See our Refunds and cancellations page for how this works.</p>
      <h2>Your responsibilities</h2>
      <p>You are responsible for valid travel documents, visas, health requirements and arriving on time. Check requirements for every country you will pass through.</p>
      <h2>Using the site</h2>
      <p>Do not misuse the site: no automated scraping, no attempts to break security, and no fraudulent bookings. We may close accounts that do.</p>
      <h2>Our responsibility</h2>
      <p><Fill>Lawyer to write the limits on liability that apply, including for airline delays, cancellations and changes.</Fill></p>
      <h2>Changes to these terms</h2>
      <p>We may update these terms. The date at the top shows the latest version. Bookings follow the terms in force when you booked.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of <Fill>state</Fill>. <Fill>Lawyer to confirm.</Fill></p>
    </LegalPage>
  )
}
