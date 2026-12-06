# Learning Local — TESTNET version

> ⚠️ **Test version. Do not use real Pi.**
> This copy of Learning Local runs on the **Pi Testnet**. Payments use **test Pi**, which have **no real value**.
> Never send Mainnet Pi to this app, and never enter a passphrase or wallet key anywhere in it.
> Data in this version (lessons, bookings, payments, refunds) is test data and may be wiped at any time.

Learning Local lets people learn from someone near them, teach what they know, and pay for lessons in Pi.
This repository (`Learning-Local-app-Test`) is the Testnet copy of `Learning-Local-app`. It is deployed **separately**,
with **its own database** and **its own Pi app (Testnet) and API key**. It never shares a database, a key or a secret with the Mainnet version.

## What is different from the Mainnet version
- `/api/config` returns a `network` field (`testnet` by default, set with `PI_NETWORK`).
- `ALLOW_EARLY_COMPLETE=1` lets a learner confirm a lesson before its start time, so the full flow can be tested quickly. It is off by default.
- After `complete` on the Pi side, if the booking cannot be marked as paid, the server no longer answers “ok” silently: it answers `already` when the booking is already paid, otherwise it logs the incident (booking id and status only, no secret) and returns the error `payment_booking_not_updated`.
- `/validation-key.txt` answers 404 when `PI_VALIDATION_KEY` is empty, and otherwise returns the key without spaces or line breaks.
- The profile badge says “Connecté avec Pi” / “Signed in with Pi” (it is a Pi sign-in, not an identity check).
- The booking timeline is translated into French.
- Privacy policy and terms state clearly that this is a test version on the Testnet, with no real value.

## Features
- Sign in with Pi (the server checks the access token with the Pi API; no password, no email).
- Teachers publish lessons, set weekly availability and have a public profile.
- Learners search by subject and by distance from a city, pick a free slot and pay in Pi, inside the app only (no external payment, no redirection).
- Booking statuses: pending, paid, confirmed, completed, cancelled, refunded, disputed, with a timeline for both people.
- Cancellation rules, disputes, admin queue for teacher payouts and learner refunds (manual), English and French.

## Academy (AI tutor)
- Since v3 the app shows only the Academy: the teacher marketplace screens (lessons, bookings, requests, reviews, profiles) are removed from the interface. Their server endpoints and tests are kept but unused.
- 11 fields of study (modules) and 39 courses, with a bilingual search on the Courses page.
- Courses taught by an AI tutor, paid once in Pi per course subscription (2 weeks, 1 month or 3 months).
- Daily lesson time with reminders: a 60 s timer in `server/index.js` calls `app.academyTick()`; reminders are also created when the learner opens the app. Reminders while the app is closed are not guaranteed (Render free plan sleeps).
- Without an AI key the catalog still works, but the AI tutor is disabled.
- Database: `db/academy.sql` (idempotent). The Testnet database is already migrated; run it only on a brand-new database.

## Testnet test module (5 Pioneers)
- Active only when the network is `testnet` (the default of this repository when `PI_NETWORK` is empty). With `PI_NETWORK=mainnet` none of it exists (its routes answer 404).
- Adds a "Test Testnet" card in the Me tab, a feedback form, and owner pages "Test des 5 Pionniers", "Testeurs" and payment incidents (`/admin/incidents`, with a recheck button).
- Payment safety: Pi steps are logged with step name, status and error code only (never a key, token or txid); a payment completed on the Pi side whose activation failed is recorded as an incident and retried at the next sign-in; a subscription approved but never paid is cancelled after 30 minutes; subscribing answers `ai_not_configured` when no AI key is set.
- Public health check: `GET /api/health` returns `ok`, `network`, `ai_ready`, `db` and `version`.
- Tester guide: `docs/TESTEURS.md` (also shown in the app, "Guide" button).
- **Database migration (run it yourself, once, on the Testnet database): `db/migration-v10-test-module.sql`** — creates `test_testers`, `test_feedback` and `ai_payment_incidents` (RLS on). It can be replayed.

## Testnet "test de réception" (A2U)
- Testnet only: with `PI_NETWORK=mainnet` the routes and the health field do not exist. The Stellar passphrase `Pi Testnet` and the Horizon address `https://api.testnet.minepi.com` are fixed in code; there is no path to Mainnet.
- A Pioneer taps "Recevoir mon envoi de test (Testnet)" in the Me card and receives a small Test-Pi amount from the app wallet (one send per account, 5 places by default, one A2U at a time). The server decides the amount and the recipient (from the database).
- Owner section: list of Pioneers who received, and a button to close the test (date and author are kept).
- Routes: `GET/POST /api/test/receive`, `GET /api/test/admin/receive`, `POST /api/test/admin/receive/close`. `/api/health` shows `test_receive: activé|désactivé`.
- Dependency: `@stellar/stellar-sdk` (signs the Testnet transaction).
- **Database migration (run it yourself, once, on the Testnet database): `db/migration-test-receive.sql`** — creates `test_receive`, `test_receive_settings` and `test_receive_notices` (RLS on). It can be replayed.

## Stack
Node 22, Express, PostgreSQL, a front end without a build step in `public/`.

## Environment variables
All values are entered **by you in Render** (never in the code). `.env.example` lists them with empty values.

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | yes | PostgreSQL connection string of the **Testnet** database (not the Mainnet one). |
| `JWT_SECRET` | yes | Long random string used to sign sessions. Use a different value from Mainnet. |
| `PI_API_KEY` | for payments | API key of the **Testnet** app in the Pi Developer Portal. |
| `PI_VALIDATION_KEY` | for domain check | Domain verification key of the Testnet app. Served at `/validation-key.txt`. |
| `ADMIN_USERNAMES` | no | Comma-separated Pi usernames allowed to open the payments queue (`#/admin`). |
| `CONTACT_PI_USERNAME` | no | Pi username shown as the contact. |
| `PI_NETWORK` | no | `testnet` (default when empty). Returned by `/api/config` (`network` field). |
| `ALLOW_EARLY_COMPLETE` | no | `1` to allow confirming a lesson before its start time (tests only). Empty = off. |
| `GEMINI_API_KEY` | for the Academy | Google AI Studio key for the AI tutor. Set this one **or** `ANTHROPIC_API_KEY`. |
| `GEMINI_API_KEYS` | no | Several Gemini keys, comma separated (each from its own Google AI Studio project). `GEMINI_API_KEY` is added to the list. A key that answers 429 is set aside for 5 minutes and the request goes to the next key. Keys are never logged. |
| `ANTHROPIC_API_KEY` | for the Academy | Anthropic Console key for the AI tutor (used when no Gemini key is set). |
| `AI_PROVIDER` | no | `gemini` or `claude`. Default: `gemini` when `GEMINI_API_KEY` is set. |
| `AI_MODEL` | no | Model name. Default: `gemini-3.5-flash` (falls back to `gemini-3.1-flash-lite`, then `gemini-2.5-flash`, on 404) or `claude-sonnet-5-5`. |
| `AI_TTS_MODEL` | no | Gemini text-to-speech model used when the phone has no voice for the Listen button. Default: tries `gemini-3.8-flash-lite-tts`, `gemini-3.8-flash-tts`, `gemini-3.1-flash-tts-preview`. |
| `APP_VERSION` | no | Version shown by `/api/health` and the test module. Default: the `package.json` version. |
| `TEST_RECEIVE_ENABLED` | no | `1` turns on the Testnet "test de réception" (A2U). Off unless this, `PI_API_KEY` and `WALLET_PRIVATE_SEED` are all set. |
| `WALLET_PRIVATE_SEED` | for the test de réception | Secret of the **Testnet** app wallet (starts with S). Server variable only, enter it yourself in Render; never in code, logs or `/api/health`. |
| `TEST_RECEIVE_AMOUNT` | no | Test-Pi amount sent to each Pioneer. Default `0.1`, capped at `1` in code. |
| `TEST_RECEIVE_MAX` | no | Maximum number of Pioneers who can receive. Default `5`. |
| `NODE_VERSION` | recommended | `22` on Render. |

## Run locally
```
npm install
cp .env.example .env      # fill in your own local values, never commit .env
psql "$DATABASE_URL" -f db/schema.sql
npm start
npm test                  # API test groups against an in-memory Postgres and a fake Pi API
```

## Deploy on Render (Testnet)
1. **Database.** Create a new PostgreSQL database just for the Testnet (Render PostgreSQL or Supabase). Run `db/schema.sql`, then `db/academy.sql`, on it once (`psql "<connection string>" -f db/schema.sql`, or paste it in the SQL editor).
2. **Pi Developer Portal.** In Pi Browser, open the Developer Portal and create (or open) the **Testnet** app. Note its API key and its domain verification key. Keep them to yourself.
3. **Web service.** In Render: *New → Web Service*, connect the GitHub repository `doappnew/Learning-Local-app-Test`, branch `main`.
   - Runtime: Node
   - Build command: `npm install --omit=dev`
   - Start command: `npm start`
   - Health check path: `/api/health`
4. **Environment.** In the *Environment* tab, add the variables from the table above yourself: `DATABASE_URL`, `JWT_SECRET`, `PI_API_KEY`, `PI_VALIDATION_KEY`, `ADMIN_USERNAMES`, `CONTACT_PI_USERNAME`, `PI_NETWORK=testnet`, `NODE_VERSION=22`, and `ALLOW_EARLY_COMPLETE=1` only if you want early confirmation for testing.
5. **Deploy**, then open `https://<your-service>.onrender.com/api/config` and check `"network": "testnet"`.
6. **Domain verification.** Set the app URL in the Developer Portal to the Render URL, check that `/validation-key.txt` shows the key, then click *Verify*.
7. **Test in Pi Browser** with test Pi only: sign in, publish a lesson, book it from another account, pay, confirm, complete.

## Security notes
- No key, secret or password is stored in this repository. `.env` is ignored by git.
- Prices come from the database, never from the browser. Every payment is checked (owner, booking, amount, state) before approval and completion.
- Unfinished Pi payments are recovered at the next sign-in.
- Logs never contain tokens, keys or secrets.
- Independent app, not operated, endorsed or sponsored by the Pi Core Team.
