import LegalPage, { Fill } from '../components/LegalPage.jsx'

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" description="What personal information Triprite collects, why, and who it is shared with.">
      <p>This policy explains what information Triprite collects when you use the site, why we collect it, and who we share it with.</p>
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Booking details:</strong> traveler names, dates of birth, contact email and phone number, and travel document details where an airline needs them.</li>
        <li><strong>Account details:</strong> your email address and a securely stored password.</li>
        <li><strong>Payment status:</strong> whether a payment succeeded and its amount. Card numbers go directly to Stripe and are not stored by Triprite.</li>
        <li><strong>Usage information:</strong> basic technical data such as browser type and pages visited. <Fill>Update once analytics is chosen.</Fill></li>
      </ul>
      <h2>Why we use it</h2>
      <p>To search and book flights, take payment, send your confirmation and receipts, give you access to your trips, keep the service secure, and answer your questions.</p>
      <h2>Who we share it with</h2>
      <ul>
        <li><strong>Airlines and our flight data provider (Duffel)</strong> so that tickets can be issued.</li>
        <li><strong>Stripe</strong> to process card payments.</li>
        <li><strong>Our email service</strong> to send confirmations, codes and receipts. <Fill>Name the provider.</Fill></li>
        <li><strong>Authorities</strong> where the law requires it.</li>
      </ul>
      <p>We do not sell your personal information.</p>
      <h2>How long we keep it</h2>
      <p><Fill>Retention period for bookings, accounts and logs.</Fill></p>
      <h2>Your choices and rights</h2>
      <p>You can ask to see, correct or delete your information, and to close your account, by emailing <Fill>support email</Fill>. <Fill>Lawyer to add California and other state privacy rights and the response time.</Fill></p>
      <h2>Security</h2>
      <p>The site uses encrypted connections. Passwords are stored in hashed form, and card details never reach our servers.</p>
      <h2>Contact</h2>
      <p>Questions about privacy: <Fill>support email</Fill>.</p>
    </LegalPage>
  )
}
