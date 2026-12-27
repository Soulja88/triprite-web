import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { usePageMeta } from '../lib/meta.js'
import { post, api, friendly, ApiError } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { Alert, Spinner } from '../components/Bits.jsx'

// Only same-site paths: stops a sign-in link from sending someone to another website afterwards.
const safeNext = (n) => (typeof n === 'string' && /^\/(?!\/)/.test(n) ? n : '/trips')

function Shell({ title, lead, children }) {
  return (
    <div className="container page-body narrow">
      <h1 className="page-title">{title}</h1>
      {lead && <p className="muted lead">{lead}</p>}
      {children}
    </div>
  )
}
const Field = ({ id, label, error, ...p }) => (
  <div className="field"><label htmlFor={id}>{label}</label><input id={id} aria-invalid={!!error || undefined} aria-describedby={`${id}e`} {...p} /><span id={`${id}e`} className="field-error">{error}</span></div>
)
const DevCode = ({ code }) => code ? <Alert tone="info">Test mode: no email is sent. Your code is <strong>{code}</strong>.</Alert> : null

export function SignIn() {
  usePageMeta('Sign in', 'Sign in to your Triprite account.', { noindex: true })
  const nav = useNavigate(); const { refresh } = useAuth()
  const [q] = useSearchParams()
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [err, setErr] = useState(null); const [busy, setBusy] = useState(false)
  async function go(e) {
    e.preventDefault(); if (busy) return
    setErr(null); setBusy(true)
    try { await post('/v1/auth/signin', { email, password }); await refresh(); nav(safeNext(q.get('next')), { replace: true }) }
    catch (er) {
      if (er.code === 'email_not_verified') { nav(`/account/verify?email=${encodeURIComponent(email)}`, { state: { devCode: er.data?.devCode } }); return }
      setErr(er)
    } finally { setBusy(false) }
  }
  return (
    <Shell title="Sign in" lead="See your trips and book faster.">
      <form className="panel form-panel" onSubmit={go} noValidate>
        {err && <Alert>{friendly(err)}</Alert>}
        <Field id="em" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field id="pw" label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-block" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
        <p className="small"><Link to="/account/forgot">Forgot your password?</Link></p>
      </form>
      <p className="center-text">New to Triprite? <Link to="/account/sign-up">Create an account</Link> or <Link to="/trips/find">find a booking</Link> without one.</p>
    </Shell>
  )
}

export function SignUp() {
  usePageMeta('Create account', 'Create a free Triprite account.', { noindex: true })
  const nav = useNavigate(); const [q] = useSearchParams()
  const [name, setName] = useState(''); const [email, setEmail] = useState(q.get('email') || ''); const [password, setPassword] = useState('')
  const [err, setErr] = useState(null); const [busy, setBusy] = useState(false)
  async function go(e) {
    e.preventDefault(); if (busy) return
    setErr(null)
    if (password.length < 8) { setErr({ code: 'weak_password' }); return }
    setBusy(true)
    try { const r = await post('/v1/auth/signup', { name: name.trim(), email, password }); nav(`/account/verify?email=${encodeURIComponent(email)}`, { state: { devCode: r.devCode } }) }
    catch (er) { setErr(er) } finally { setBusy(false) }
  }
  return (
    <Shell title="Create your account" lead="Free. We will email you a 6-digit code to confirm it is you.">
      <form className="panel form-panel" onSubmit={go} noValidate>
        {err && <Alert>{friendly(err)} {err.code === 'email_taken' && <Link to="/account/sign-in">Sign in</Link>}</Alert>}
        <Field id="nm" label="Your name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        <Field id="em" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field id="pw" label="Password (8 or more characters)" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn btn-block" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
        <p className="muted small">By creating an account you agree to our <Link to="/terms">Terms</Link> and <Link to="/privacy">Privacy policy</Link>.</p>
      </form>
      <p className="center-text">Already have an account? <Link to="/account/sign-in">Sign in</Link></p>
    </Shell>
  )
}

export function Verify() {
  usePageMeta('Confirm your email', 'Enter the 6-digit code we emailed you.', { noindex: true })
  const nav = useNavigate(); const { refresh } = useAuth(); const [q] = useSearchParams()
  const email = q.get('email') || ''
  const [code, setCode] = useState(''); const [err, setErr] = useState(null); const [busy, setBusy] = useState(false)
  const [dev, setDev] = useState(history.state?.usr?.devCode || '')
  const [sent, setSent] = useState(false)
  async function go(e) {
    e.preventDefault(); if (busy) return
    setErr(null); setBusy(true)
    try { await post('/v1/auth/verify', { email, code: code.trim() }); await refresh(); nav('/trips', { replace: true }) } catch (er) { setErr(er) } finally { setBusy(false) }
  }
  async function resend() {
    setErr(null); setSent(false)
    try { const r = await post('/v1/auth/resend', { email }); setDev(r.devCode || ''); setSent(true) } catch (er) { setErr(er) }
  }
  return (
    <Shell title="Check your email" lead={`We sent a 6-digit code to ${email || 'your email'}. It works for 15 minutes.`}>
      <form className="panel form-panel" onSubmit={go} noValidate>
        <DevCode code={dev} />
        {sent && <Alert tone="info">A new code is on its way.</Alert>}
        {err && <Alert>{friendly(err)}</Alert>}
        <Field id="cd" label="6-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        <button className="btn btn-block" disabled={busy || code.length !== 6}>{busy ? 'Checking...' : 'Confirm'}</button>
        <button type="button" className="linklike" onClick={resend}>Send me a new code</button>
      </form>
    </Shell>
  )
}

export function Forgot() {
  usePageMeta('Reset password', 'Reset your Triprite password.', { noindex: true })
  const nav = useNavigate()
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false); const [err, setErr] = useState(null)
  async function go(e) {
    e.preventDefault(); setErr(null); setBusy(true)
    try { const r = await post('/v1/auth/forgot', { email }); nav(`/account/reset?email=${encodeURIComponent(email)}`, { state: { devCode: r.devCode } }) } catch (er) { setErr(er) } finally { setBusy(false) }
  }
  return (
    <Shell title="Forgot your password?" lead="Enter your email and we will send a code to set a new one.">
      <form className="panel form-panel" onSubmit={go} noValidate>
        {err && <Alert>{friendly(err)}</Alert>}
        <Field id="em" label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="btn btn-block" disabled={busy}>{busy ? 'Sending...' : 'Send code'}</button>
      </form>
    </Shell>
  )
}

export function Reset() {
  usePageMeta('Set a new password', 'Choose a new Triprite password.', { noindex: true })
  const nav = useNavigate(); const { refresh } = useAuth(); const [q] = useSearchParams()
  const email = q.get('email') || ''
  const [code, setCode] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(null); const [busy, setBusy] = useState(false)
  const dev = history.state?.usr?.devCode || ''
  async function go(e) {
    e.preventDefault(); setErr(null); setBusy(true)
    try { await post('/v1/auth/reset', { email, code: code.trim(), newPassword: pw }); await refresh(); nav('/trips', { replace: true }) } catch (er) { setErr(er) } finally { setBusy(false) }
  }
  return (
    <Shell title="Set a new password" lead={`If ${email || 'that email'} has an account, we sent a 6-digit code.`}>
      <form className="panel form-panel" onSubmit={go} noValidate>
        <DevCode code={dev} />
        {err && <Alert>{friendly(err)}</Alert>}
        <Field id="cd" label="6-digit code" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        <Field id="pw" label="New password (8 or more characters)" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button className="btn btn-block" disabled={busy}>{busy ? 'Saving...' : 'Save and sign in'}</button>
      </form>
    </Shell>
  )
}

export function Account() {
  usePageMeta('Your account', 'Manage your Triprite account.', { noindex: true })
  const nav = useNavigate(); const { user, ready, setUser, signOut } = useAuth()
  const [name, setName] = useState(''); const [msg, setMsg] = useState(''); const [err, setErr] = useState(null)
  const [cur, setCur] = useState(''); const [nw, setNw] = useState(''); const [pwMsg, setPwMsg] = useState(''); const [pwErr, setPwErr] = useState(null)
  const [delPw, setDelPw] = useState(''); const [delOpen, setDelOpen] = useState(false); const [delErr, setDelErr] = useState(null)
  useEffect(() => { if (user) setName(user.name || '') }, [user])
  useEffect(() => { if (ready && !user) nav('/account/sign-in?next=/account', { replace: true }) }, [ready, user, nav])
  if (!user) return <Shell title="Your account"><p className="muted"><Spinner /> Loading...</p></Shell>

  async function saveName(e) { e.preventDefault(); setMsg(''); setErr(null); try { setUser(await api('/v1/me', { method: 'PATCH', body: { name } })); setMsg('Saved.') } catch (er) { setErr(er) } }
  async function savePw(e) { e.preventDefault(); setPwMsg(''); setPwErr(null); try { await post('/v1/me/password', { currentPassword: cur, newPassword: nw }); setPwMsg('Password changed.'); setCur(''); setNw('') } catch (er) { setPwErr(er) } }
  async function del(e) { e.preventDefault(); setDelErr(null); try { await post('/v1/me/delete', { password: delPw }); await signOut(); nav('/', { replace: true }) } catch (er) { setDelErr(er) } }

  return (
    <Shell title="Your account">
      <form className="panel form-panel" onSubmit={saveName}>
        <h2>Details</h2>
        {err && <Alert>{friendly(err)}</Alert>}{msg && <Alert tone="info">{msg}</Alert>}
        <Field id="nm" label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <div className="field"><label htmlFor="ae">Email</label><input id="ae" value={user.email} readOnly /></div>
        <button className="btn">Save name</button>
      </form>
      <form className="panel form-panel" onSubmit={savePw}>
        <h2>Change password</h2>
        {pwErr && <Alert>{friendly(pwErr)}</Alert>}{pwMsg && <Alert tone="info">{pwMsg}</Alert>}
        <Field id="cp" label="Current password" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />
        <Field id="np" label="New password (8 or more characters)" type="password" autoComplete="new-password" value={nw} onChange={(e) => setNw(e.target.value)} />
        <button className="btn">Change password</button>
      </form>
      <div className="panel form-panel">
        <h2>Sign out</h2>
        <button className="btn btn-ghost" onClick={async () => { await signOut(); nav('/') }}>Sign out</button>
      </div>
      <div className="panel form-panel danger-zone">
        <h2>Delete account</h2>
        <p className="muted">This removes your sign-in and personal details. Past bookings stay on record with the airline. You cannot delete while you have upcoming trips.</p>
        {!delOpen ? <button className="btn btn-ghost" onClick={() => setDelOpen(true)}>Delete my account</button> : (
          <form onSubmit={del}>
            {delErr && <Alert>{friendly(delErr)}</Alert>}
            <Field id="dp" label="Enter your password to confirm" type="password" autoComplete="current-password" value={delPw} onChange={(e) => setDelPw(e.target.value)} />
            <button className="btn btn-danger">Delete forever</button>
          </form>
        )}
      </div>
    </Shell>
  )
}
