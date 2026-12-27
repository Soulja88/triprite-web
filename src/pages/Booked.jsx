import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'
import { api, friendly } from '../lib/api.js'
import { Alert, Spinner } from '../components/Bits.jsx'
import TripView from '../components/TripView.jsx'
import { useAuth } from '../lib/auth.jsx'
import { asset } from '../lib/asset.js'

export default function Booked() {
  usePageMeta('Booking confirmed', 'Your Triprite booking confirmation.', { noindex: true })
  const [q] = useSearchParams()
  const id = q.get('id')
  const { state } = useLocation()
  const { user } = useAuth() || {}
  const [b, setB] = useState(state?.booking || null)
  const [err, setErr] = useState(null)
  const [emails, setEmails] = useState(false)
  useEffect(() => { api('/v1/config').then((c) => setEmails(!!c.confirmationEmails)).catch(() => {}) }, [])
  useEffect(() => { if (id && !b) api(`/v1/bookings/${encodeURIComponent(id)}`).then(setB).catch(setErr) }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!id) return <div className="container page-body narrow"><h1>Nothing to show</h1><Link className="btn" to="/trips">Go to My trips</Link></div>
  return (
    <div className="container page-body">
      {err && <Alert>{err.status === 401 || err.status === 404 ? 'We could not open this booking on this device. Use "Find my booking" with your reference and last name.' : friendly(err)} <Link to="/trips/find">Find my booking</Link></Alert>}
      {!b && !err && <p className="muted"><Spinner /> Loading your booking...</p>}
      {b && (
        <>
          <div className="celebrate">
            <img src={asset('images/mascot-megaphone.webp')} alt="" width="120" height="190" />
            <div>
              <h1>You're booked!</h1>
              <p className="muted">{emails ? `We sent a confirmation to ${b.contactEmail}. ` : ''}Save your booking reference. You can look this trip up any time with the reference and a traveler's last name.</p>
            </div>
          </div>
          <TripView booking={b} onChanged={setB} printable />
          {!user && (
            <div className="panel nudge no-print">
              <h2>Keep your trips in one place</h2>
              <p className="muted">Create a free account with <strong>{b.contactEmail}</strong> and this trip appears in My trips on any device.</p>
              <Link className="btn" to={`/account/sign-up?email=${encodeURIComponent(b.contactEmail || '')}`}>Create an account</Link>
            </div>
          )}
        </>
      )}
    </div>
  )
}
