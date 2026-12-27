# Website phases 2 and 3: handover

Built overnight on a local copy. **Nothing is committed or pushed.** Everything was tested with PRETEND airlines and PRETEND payments (`cd backend && npm run dev:pretend`). It has not yet run against the real Duffel sandbox, real Stripe, or the Render server.

## What works (pretend mode, end to end in a real browser)
- Search results (sort, filters, nearby-date prices, loading, empty, error, "server waking up" states), flight details with live re-pricing, checkout (travelers, bags, seat map, contact), card payment, declined card books nothing, double click does not double charge, confirmation page with print, guest checkout, My trips (upcoming/past), trip detail, cancel with refund quote, find my booking (reference + last name), sign up with 6-digit code, sign in/out, forgot/reset, account (name, password, delete).
- Backend: 41 tests pass (was 35).

## Backend changes (backend/src)
- Website access (CORS) for triprite.com and www.triprite.com; HttpOnly cookie sessions plus CSRF check; app bearer tokens unchanged.
- Search and offers are public, rate limited per visitor.
- `POST /v1/checkout/intent` (card payment prepared for the exact total) and `POST /v1/bookings` accepts `paymentIntentId`. The server checks the amount with the payment provider before buying the ticket.
- Guest checkout, guest trip claiming after sign-in with the same email, `POST /v1/bookings/find`.
- Bookings now store contact email, traveler names, itinerary, extras, card label (automatic migration).
- New: `GET /v1/config`, `GET /v1/session`, `PATCH /v1/me`, `POST /v1/me/password`, `POST /v1/me/delete`, `POST /v1/auth/signout`, booking confirmation email hook.

## To go live on the test server (needs you)
1. Render env vars: `WEB_ORIGINS` (already in render.yaml), `TRUST_PROXY=true`, `STRIPE_PUBLISHABLE_KEY` (pk_test_ only), `COOKIE_SAMESITE=None` until the API is at api.triprite.com, then `Lax` plus `COOKIE_DOMAIN=.triprite.com`. These are in render.yaml; the publishable key is `sync: false`, so paste it in Render.
2. Tell me to commit and push, then Render redeploys.
3. Build the site with `VITE_API_URL=https://<your api address> npm run build`.
4. Test one real Stripe test-mode card payment including a 3D Secure card (4000 0025 0000 3155). Only the pretend path and unit tests have run so far; the Stripe code (`createIntent`, `verifyIntent`) is covered by tests with a fake Stripe, not the real one.

## Known gaps and decisions
- Round trips: backend search only maps the outbound flight. The site shows a notice and searches one-way.
- Seats and bags only for one traveler (the seat/bag data is per person). With 2+ travelers the page says to add them with the airline.
- Cross-site cookies (onrender.com vs triprite.com) can be blocked by Safari. Moving the API to api.triprite.com fixes it. Do this before launch.
- Still not built: Stripe webhooks, permanent database and paid Render plan (free plan loses data on restart), real email (Resend), monitoring, the admin panel, Sign in with Apple on the web, a real airport search (still a short list).
- Account deletion keeps booking records (needed for the airline and refunds) but detaches them; blocked while a trip is upcoming.
- Honest Trip remains off. No real money moves; test keys only.
