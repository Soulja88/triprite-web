// Talks to the Triprite backend. The address comes from VITE_API_URL at build time.
// Sign-in is an HttpOnly cookie set by the server, so nothing secret is ever stored by these scripts.
export const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, code, data = {}) {
    super(code)
    this.status = status
    this.code = code
    this.data = data
  }
}

// Plain-English messages for every error code the backend can send. Never show a raw code to a traveller.
const MESSAGES = {
  network: 'We could not reach Triprite. Check your connection and try again.',
  server_error: 'Something went wrong on our side. Please try again in a moment.',
  rate_limited: 'That was a lot of requests in a short time. Please wait a moment and try again.',
  too_many_attempts: 'Too many tries. Please wait 15 minutes and try again.',
  invalid_search: 'Check your airports and date and try again.',
  offer_expired: 'This fare is no longer available. If your card shows a pending charge, it is released automatically and nothing is taken. Search again to see current prices.',
  price_changed: 'The airline changed this price. Please review the new total.',
  checkout_changed: 'Your cart changed while you were paying. Nothing was charged. Please review and try again.',
  card_declined: 'Your card was declined. You have not been charged. Try another card.',
  insufficient_funds: 'Your card has insufficient funds. You have not been charged.',
  authentication_required: 'Your bank needs extra confirmation for this card. Please try again.',
  payment_not_completed: 'The payment was not completed. You have not been charged.',
  amount_mismatch: 'The payment did not match the total. You have not been charged.',
  email_required: 'Enter a valid email address for the first traveler. We send the confirmation there.',
  invalid_booking: 'Some traveler details are missing or not valid. Please check the form.',
  unknown_service: 'One of your extras is no longer available. Please remove it and try again.',
  invalid_credentials: 'That email and password do not match.',
  email_not_verified: 'Please confirm your email first. We sent you a new code.',
  email_taken: 'There is already an account with that email. Try signing in.',
  invalid_email: 'Enter a valid email address.',
  weak_password: 'Use a password with at least 8 characters.',
  invalid_code: 'That code is not right or has expired. Request a new one.',
  wrong_password: 'That password is not right.',
  invalid_name: 'Enter your name.',
  has_upcoming_trips: 'You still have upcoming trips. Cancel them or take them first, then you can delete your account.',
  not_found: 'We could not find that. Check the details and try again.',
  unauthorized: 'Please sign in to continue.',
  session_expired: 'Your session ended. Please sign in again.',
  booking_paused: 'New bookings are paused for a short while while we fix something. Your existing trips are not affected. Please try again soon.',
  upgrade_required: 'Please update the Triprite app to keep booking.',
  bad_origin: 'Please reload the page and try again.',
}
export const friendly = (e) => MESSAGES[e?.code] || MESSAGES.server_error

let wakeListener = null
export const onWaking = (fn) => { wakeListener = fn }

async function once(path, { method = 'GET', body, headers = {}, signal } = {}) {
  let res
  try {
    res = await fetch(API_URL + path, {
      method,
      credentials: 'include',
      signal,
      headers: { 'Content-Type': 'application/json', 'X-Triprite-Client': 'web', ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (e) {
    if (e?.name === 'AbortError') throw e
    throw new ApiError(0, 'network')
  }
  let data = null
  try { data = await res.json() } catch { /* empty body */ }
  if (!res.ok) {
    const { code, ...rest } = data || {}
    throw new ApiError(res.status, code || (res.status >= 500 ? 'server_error' : 'network'), rest)
  }
  return data
}

// The free server host sleeps when idle and takes up to a minute to wake. Retry a few times and tell the page.
export async function api(path, opts = {}) {
  const attempts = opts.method && opts.method !== 'GET' && !opts.retry ? 1 : 4
  for (let i = 0; i < attempts; i++) {
    try {
      const out = await once(path, opts)
      if (i > 0) wakeListener?.(false)
      return out
    } catch (e) {
      const asleep = e instanceof ApiError && (e.code === 'network' || e.status === 502 || e.status === 503 || e.status === 504)
      if (!asleep || i === attempts - 1) { wakeListener?.(false); throw e }
      wakeListener?.(true)
      await new Promise((r) => setTimeout(r, 4000 * (i + 1)))
    }
  }
}

export const post = (path, body, opts = {}) => api(path, { method: 'POST', body: body ?? {}, ...opts })
