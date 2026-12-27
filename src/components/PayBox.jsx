import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { loadStripe } from '../lib/stripe.js'
import { Alert, Spinner } from './Bits.jsx'

// The card form. With real Stripe it is Stripe's own Payment Element (card, Apple Pay, Google Pay, 3D Secure),
// so card details never reach Triprite. In pretend (test) mode it is a small practice form.
const PayBox = forwardRef(function PayBox({ mode, publishableKey, clientSecret }, ref) {
  const mountRef = useRef(null)
  const stripeRef = useRef(null)
  const elementsRef = useRef(null)
  const [status, setStatus] = useState(mode === 'stripe' ? 'loading' : 'ready')
  const [card, setCard] = useState('')

  useEffect(() => {
    if (mode !== 'stripe' || !clientSecret) return undefined
    let element
    let dead = false
    loadStripe().then((Stripe) => {
      if (dead) return
      stripeRef.current = Stripe(publishableKey)
      elementsRef.current = stripeRef.current.elements({ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#2273d1', borderRadius: '14px', fontFamily: 'Mulish, system-ui, sans-serif' } } })
      element = elementsRef.current.create('payment')
      element.mount(mountRef.current)
      element.on('ready', () => setStatus('ready'))
    }).catch(() => setStatus('failed'))
    return () => { dead = true; element?.destroy?.() }
  }, [mode, publishableKey, clientSecret])

  useImperativeHandle(ref, () => ({
    // Resolves { ok: true } once the payment is authorized, or { ok: false, code } with a friendly code.
    async confirm() {
      if (mode !== 'stripe') {
        const n = card.replace(/\s/g, '')
        if (n.length < 12) return { ok: false, code: 'card_declined' }
        if (/^4000000000000002$/.test(n)) return { ok: false, code: 'card_declined' }
        return { ok: true }
      }
      const { error, paymentIntent } = await stripeRef.current.confirmPayment({ elements: elementsRef.current, redirect: 'if_required' })
      if (error) return { ok: false, code: error.type === 'validation_error' ? 'validation' : error.code === 'card_declined' ? 'card_declined' : 'payment_not_completed', message: error.message }
      if (paymentIntent?.status === 'requires_capture' || paymentIntent?.status === 'succeeded') return { ok: true }
      return { ok: false, code: 'payment_not_completed' }
    },
  }), [mode, card])

  if (mode !== 'stripe') {
    return (
      <div className="mock-card">
        <Alert tone="info">Practice mode. No real card is used and no money moves. Try 4242 4242 4242 4242, or 4000 0000 0000 0002 to see a declined card.</Alert>
        <div className="field"><label htmlFor="mock-card">Card number</label>
          <input id="mock-card" inputMode="numeric" autoComplete="off" value={card} onChange={(e) => setCard(e.target.value)} placeholder="4242 4242 4242 4242" /></div>
      </div>
    )
  }
  return (
    <div>
      {status === 'loading' && <p className="muted"><Spinner label="Loading the card form" /> Loading the secure card form...</p>}
      {status === 'failed' && <Alert>We could not load the secure card form. Check your connection, turn off any ad blocker for this page, and reload.</Alert>}
      <div ref={mountRef} />
    </div>
  )
})
export default PayBox
