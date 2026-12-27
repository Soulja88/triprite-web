import LegalPage, { Fill } from '../components/LegalPage.jsx'

export default function Refunds() {
  return (
    <LegalPage title="Refunds and cancellations" description="How cancellations and refunds work for flights booked through Triprite.">
      <p>Whether you can cancel or change a flight, and how much you get back, is set by the airline&rsquo;s fare rules for your ticket. This page explains how that works with Triprite.</p>
      <h2>Refundable and non-refundable fares</h2>
      <p>Each flight shows whether the fare is refundable before you pay. A refundable fare can be cancelled for a refund, minus any airline charges. A non-refundable fare usually cannot, although taxes may sometimes be returned.</p>
      <h2>How to cancel</h2>
      <p>Open <strong>My trips</strong>, choose the booking and select Cancel. We show what the airline will refund before you confirm. If you booked as a guest, find the booking with your booking reference and last name.</p>
      <h2>When you get your money back</h2>
      <p>Refunds go back to the card you paid with. Timing depends on the airline and your bank. <Fill>Typical time to confirm.</Fill></p>
      <h2>The Triprite booking fee</h2>
      <p><Fill>Decision needed: whether the booking fee is refunded when a ticket is cancelled. Lawyer to confirm the wording.</Fill></p>
      <h2>If the airline changes or cancels your flight</h2>
      <p>If an airline cancels your flight or changes it significantly, you may be entitled to a refund or another flight. <Fill>Lawyer to confirm how this is handled and described.</Fill></p>
      <h2>Contact</h2>
      <p>For help with a cancellation, email <Fill>support email</Fill> with your booking reference.</p>
    </LegalPage>
  )
}
