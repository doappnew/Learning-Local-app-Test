# Learning Local Academy (AI tutor): install notes for Claude Code

New files (copy as they are, in BOTH repos): server/academy/catalog.js, server/academy/tutor.js, server/academy/routes.js,
db/academy.sql, public/academy.js, test/academy.test.js.

Shared files with small "Academy" hooks. In the Testnet repo MERGE these changes, do NOT overwrite the file:
- server/app.js: `require('./academy/routes')`; createApp receives `claude`; `let academy = null;`; `await academy.purgeUser(id)` in DELETE /api/me;
  in POST /api/payments/incomplete, call `academy.handleIncomplete(id, req.user, p)` right after the user check and return its result when not null;
  `academy = mountAcademy({...}); app.academyIdle = academy.idle;` just before the "Pi domain verification + static site" block.
- server/index.js: build `claude` with createClaudeClient({ apiKey: process.env.ANTHROPIC_API_KEY, model: process.env.AI_MODEL || 'claude-sonnet-5-5' }) and pass it to createApp.
- public/index.html: `<script src="/academy.js">` before app.js, and one more tab `<a href="#/academy" data-tab="academy">` (between Teach and Learning).
- public/app.js: the "Academy (AI tutor) plug-in" block before the click listener, and `${window.LLAcademy ? window.LLAcademy.homeCard() : ''}` after the hero on the home page.
- public/i18n-v2.js: key nav_academy (en/fr).  public/styles.css: tabs grid repeat(6, 1fr) and the "Academy" CSS block at the end.
- public/privacy.html and public/terms.html: the "AI tutor (Academy)" sections (EN + FR).
- test/helpers.js (loads db/academy.sql, fake Claude, registerSubPayment), test/ui-harness.js, package.json test script, .env.example (ANTHROPIC_API_KEY, AI_MODEL).

Database: apply db/academy.sql once on the Supabase project of each app (it is idempotent).
Render env var to add by the owner (never in chat): ANTHROPIC_API_KEY (and optionally AI_MODEL).
Tests: `npm test` must run flow.test.js then academy.test.js.


## v2 (course subscriptions) - what changed
- Message packs and credits are gone. A learner picks a course, gives level/age/goal, chooses a plan
  (intensive 14 d / steady 30 d / relaxed 90 d; prices and daily caps are constants in server/academy/routes.js `PLANS`)
  and pays ONCE in Pi (metadata.subscriptionId). Access runs from payment to ends_at; renewing extends it.
- db/academy.sql drops the empty v1 tables (ai_wallets, ai_ledger, ai_purchases) and adds ai_subscriptions, ai_usage,
  ai_notifications, ai_unit_material and profile/schedule columns on ai_enrollments. Run it once per database.
- Daily lesson time: POST /enrollments/:id/schedule. A 60 s timer in server/index.js (`app.academyTick`) plus a lazy tick on
  GET /notifications creates reminders. The app shows a banner (and vibrates / uses the Notification API when allowed).
  Reminders when the app is closed are NOT guaranteed (Render free sleeps; no Web Push in this version).
- Server/app.js needs one extra line: `app.academyTick = academy.tick;` after `app.academyIdle = academy.idle;`.
- Server/index.js needs the setInterval calling `app.academyTick()` every 60 s.

## AI engine (Gemini or Claude)
- server/index.js now calls `createAiClient(process.env)` (server/academy/tutor.js): GEMINI_API_KEY -> Gemini (default model gemini-3.5-flash; on HTTP 404 it falls back to gemini-3.1-flash-lite then gemini-2.5-flash),
  otherwise ANTHROPIC_API_KEY -> Claude. AI_PROVIDER and AI_MODEL override. Replace the old `createClaudeClient` block in index.js accordingly.
- privacy.html now names the engine provider neutrally (Google Gemini or Anthropic Claude).

## v3 (Academy-only app) - what changed in the interface
The app no longer shows the teacher marketplace. Teachers, lessons, bookings, requests, reviews and the profile editor are gone from the UI.
Server endpoints of the old marketplace are untouched and unused (they can be removed in a later cleanup).

Files to MERGE (do not overwrite blindly: the repos have their own fixes, e.g. icon-512.png logo, Testnet notice, network field):
- public/app.js: old pages/actions/forms removed; new HOME strings and pageHome (hero, stats, 3 plans one under another, 4 steps, 11 module cards, why-us);
  pageMe/pageAbout/pageAdmin simplified; routes only home/me/about/admin; 'toggle-lang' and 'goto-plans' actions.
- public/academy.js: module cards with images, #/academy?domain=..., #/academy/mine, course cards with thumbnails, exports moduleCard and tr.
- public/index.html: 4 tabs (Home, Courses, My courses, Me). public/i18n-v2.js: nav_academy = Courses, nav_mine.
- public/styles.css: tabs grid 4 columns + block "Home: professional layout" at the end.
- public/img/modules/: 6 supplied pictures (jpg: languages, math-science, arts-music, exam-prep, health, teaching, shown whole on a blurred 16:9 backdrop) + 5 drawn illustrations (svg: technology, business, trades, kids-school, other).
- public/terms.html, public/privacy.html: rewritten for the Academy only. KEEP any Testnet notice box and the publisher line.
- server/academy/catalog.js: 8 new courses (39 total, 11 modules), new domain "Teaching & Mentoring"; server/academy/tutor.js: style for that domain.
- public/academy.js also: Courses page lists EVERY course under its module with a bilingual search box; home module cards list their courses.
- test/academy.test.js: expects 11 domains and the new course ids.

- Gemini fix: gemini-2.5-flash returns 404 for new keys (Google limits 2.5 models to recent users), so the default is now gemini-3.5-flash with fallbacks. Business & Finance now has a supplied picture (business.jpg; business.svg removed).

## v5 — Audio (text-to-speech) for language learning
- No server change, no DB change. Each tutor answer has a 🔊 Listen button (device speechSynthesis, free).
- Catalog: `SPEECH` map in `server/academy/catalog.js` gives language courses a `speech` code (en-US, fr-FR, zh-CN, es-ES); `speech` is exposed in publicCourse.
- Tutor prompt: for courses with `speech`, the AI writes target-language words in **bold** + pronunciation in parentheses; the button reads only the bold parts slowly (rate 0.85) in that language. Other courses: whole answer in the UI language.
- Limits: depends on voices installed on the phone (Chinese often needs a voice pack); not yet tested in Pi Browser.

## v6 — Professional coach prompt + drawings
- `buildSystemPrompt` (server/academy/tutor.js): new sections PROFESSIONAL COACH ROLE (diagnose errors, no restart, real examples, unit review, honesty, safety) and DRAWINGS AND DEMONSTRATIONS (tutor emits ```svg blocks).
- `public/academy.js`: `safeSvg()` rebuilds the SVG from a whitelist (no script/image/link/style/events/url()); invalid SVG falls back to a code block. CSS `.ac-draw`.
- chat maxTokens 1000 -> 1600. No DB change.
- v6b: tutor is named LIA; added LESSON SHAPE, re-explanation and reference rules (tutor.js).
- v7: virtual teacher persona per domain (first name + 'enseignant virtuel' label, honest if asked). TEACHERS map in catalog.js; header in study view.

## v8 — Owner space (admin)
- DB: run `db/migration-v8-owner-space.sql` (tables academy_settings, academy_images, RLS on) on Testnet and Mainnet Supabase. Safe to re-run. Without it the app still works with default prices, but saving in the owner space fails.
- Server (`server/academy/routes.js`): prices/days/caps come from academy_settings (defaults = DEFAULT_PLANS); `GET/PUT /api/academy/admin/settings`, `PUT/DELETE /api/academy/admin/images/:key`, public `GET /api/academy/domain-image/:key`, `GET /api/academy/admin/subscriptions`. Owner instructions are injected in the tutor prompt as OWNER INSTRUCTIONS, below the safety rules. `server/app.js`: the 128 kb JSON limit skips PUT /api/academy/admin/images/ (own 2.8 MB parser).
- Front: new `public/admin.js` (loaded after academy.js in index.html); `pageAdmin` in app.js delegates to it. Pictures are resized in the browser (1200 px JPEG) and stored in the database.
- ADMIN_USERNAMES must contain the owner (ADONASGO).

## v9 — Course sheet, course room, audio and payment-button fixes
- Course sheet (`pageCourse`): overview, required level, estimated time (units x ~45 min, labelled as an estimate), objectives, prerequisites by level, skills (unit titles), detailed programme, assessment, pace per plan. Nothing invented: all derived from the catalog.
- Course room (`renderStudy`): header with teacher, progress, collapsible subscription, unit navigator, unit goal, tabs Lesson / Teacher / Practice. Teacher tab: chat + quick actions (explain again, another example, exercise, correct my answer, where do I struggle?). Lesson tab: AI lesson notes already generated for the unit (new read-only `GET /api/academy/enrollments/:id/material?unit=`; no AI call, no cap cost). Practice tab: quiz and explained corrections.
- Audio: voices list is often empty in phone WebViews, so the app no longer refuses; the "no audio" message shows only if nothing starts within 3.5 s or the phone reports an error.
- Payment button: UI-only watchdog (45 s) frees the button and says what to do when Pi never opens the payment window. Payment, approve/complete and authentication code are untouched.
- Header: brand name no longer cut on narrow phones; username chip truncates; inputs at 16 px; 44 px touch targets; no horizontal overflow (checked at 360 and 390 px).

## v10 — Payment: permission asked at payment time
- Cause: after a restored session, `Pi.createPayment` never calls back because `Pi.authenticate` was not called with the "payments" scope in the current page.
- `public/academy.js`: `ensurePayAuth()` runs `Pi.authenticate(['username','payments'])` BEFORE `/subscribe` and `createPayment` (once per page); refusal/failure or a different Pi account => clear EN/FR message, no `ai_subscriptions` row. An incomplete payment found then is sent to `/api/payments/incomplete` and awaited. `onError` shows the SDK message (also `console.error`, no secrets); `onCancel` is logged.
- `public/app.js`: normal sign-in asks only `['username']`.
- New test file `test/pay-ui.test.js` (fake window + fake Pi SDK); `package.json` test script runs it after `academy.test.js`. Server payment code unchanged.

## v11 — Server voice fallback (Gemini text to speech)
- Why: some phones/WebViews have no text-to-speech voice, so the 🔊 button stayed silent.
- Flow: the button first uses the phone's voice; if the phone has none (or nothing starts within 3.5 s, or it reports an error) the app asks `POST /api/academy/enrollments/:id/tts {messageId, parts[]}` and plays the returned WAV.
- Server: `createGeminiClient().speak(text)` tries `AI_TTS_MODEL` if set, else gemini-3.8-flash-lite-tts, gemini-3.8-flash-tts, gemini-3.1-flash-tts-preview (404/400 moves to the next). Raw PCM is wrapped as WAV. Only text that really belongs to the learner's own tutor message is accepted, an active subscription is required, 40 audios per learner per day, failures return 503 `tts_unavailable`. Claude engine: 501 (no TTS).
- Not verified against the real Gemini API from the build machine: model availability depends on the API key's account and quota. Optional env var `AI_TTS_MODEL` forces a model.
- Test harness: `test/ui-harness.js` fake engine has `speak()`.

## v12 — Whole-answer audio, voice questions, steady teacher voices
- Listen now reads the WHOLE tutor answer (drawings and code skipped). Phone voice: language-course bold words in the course language, explanations in the learner's language, rate 0.85/0.92. Server voice: the whole answer (up to 8 chunks of 380 characters), one WAV per message, cached client-side.
- Voice per teacher (`VOICES`/`voiceFor` in catalog.js: Afi Kore, Joseph Charon, Jean Orus, Koffi Fenrir, Sènami Aoede, Donatien Puck, Gildas Orus, Rosine Leda, Nadège Zephyr, Armand Charon, Florent Orus) and a calm, warm, face-to-face style (`speech_metadata.style` for gemini-3.8 TTS, spoken instruction for the preview model).
- Voice input: 🎤 button (MediaRecorder, max 60 s) -> `POST /api/academy/enrollments/:id/stt {mime, data(base64)}` -> Gemini transcription -> sent as a normal chat message (counts 1) -> the answer is read aloud automatically. Toggle "Spoken answers" reads every answer. Limits: active subscription, audio types allowlist, 2 MB, 60 per learner per day, 501 with the Claude engine. `server/app.js` skips the 128 kb JSON limit for that route (own 3 MB parser).
- Needs microphone permission in the browser; if Pi Browser blocks it the app says so and the learner types instead.
- privacy.html mentions the voice features.

## v13 — Classroom stage (live captions)
- `public/academy.js`: new `startLecture`, `stageHtml`, `updateStage` (`#ac-captions`); the teacher speaks the lesson and the words appear as they are said (device voice per sentence, or server voice chunk by chunk). Controls: pause/resume, replay, speed, show all text. Written conversation moved into a collapsed `<details class="ac-history">`. Spoken answers are on by default.
- `public/styles.css`: `.ac-stage`, `.ac-captions`, `.ac-history` (appended at the end).
- `server/academy/routes.js`: `TTS_DAILY_MAX` 40 -> 150 (several chunks per lesson).
- No database change, no change to payment/auth.
- v13b: routes.js now logs status/name/message of failed chat, tts and stt (no secrets) to diagnose Gemini errors.

## v14 — Room layout
- public/academy.js renderTeacherTab: one coloured block per tool (stage navy, microphone orange, written question green, quick requests amber, written conversation grey), with titles and short help; strings sec_*.
- public/styles.css: v14 block appended at the end. No server or DB change.

## v15 — Voice quota
- Cause of audio stopping: Gemini TTS answered 429 (free quota) after the first pieces. Fix: server tries the next TTS model on 429/5xx; client sends ~1100-character requests (3x fewer), retries with 6/15/30 s waits and shows "voice busy" status.

## v16 — Bright catalogue and all domain pictures
- Bright blue-to-turquoise banner (.ac-hero, .ac-room-head), module tile grid (data-action ac-jump), domain banners with colour per field, level tags coloured.
- public/img/modules: technology.jpg, trades.jpg, kids-school.jpg, other.jpg added (supplied pictures); the four old .svg files are removed. PHOTO set covers all 11 domains.
- No server, database, payment or authentication change.

## v17 — Faster tutor answers
- tutor.js: each Gemini call times out after 25 s (was 60 s) and then moves to the next model, as it does on 404/429/5xx; Gemini 3 models use thinkingLevel low (retried without it on a 400); total wait capped near 50 s. Same rule for transcription.

## v18 — Glass look
- Top band (name + user) is bright blue glass and shows on the HOME page only (body.on-home set in app.js route()); other pages are full screen.
- Bottom bar hides while scrolling down and returns on scroll up (body.hide-tabs).
- Home slideshow: cinematic drift, light sweep, glass dots with progress fill; bright hero body.
- No server/database/payment/auth change.

## v19 — Lesson record, chapter band, PDF
- NEW DEPENDENCY: pdfkit. Run `npm install pdfkit` in each repo (package.json / package-lock.json are NOT in the zip so the Testnet package name is kept).
- server/academy/pdf.js, server/fonts (DejaVu Sans, Bold, Mono), routes GET /enrollments/:id/lesson and /lesson.pdf (subscription required, owner only).
- Lesson tab shows everything the teacher said in the unit + PDF download; animated chapter band above the tabs.
- Known limit: Chinese/Arabic/other non-Latin characters appear as ? in the PDF (font has Latin, Greek, Cyrillic).

## v20 — Three daily periods + classroom board
- DB: db/migration-v9-slots.sql (adds ai_enrollments.sched_slots jsonb; also in db/academy.sql). Apply it BEFORE deploying this version on each database.
- routes.js: POST /schedule accepts { slots: {morning, afternoon, evening}, tz } (minutes of the day; morning <12:00, afternoon 12:00-17:59, evening >=18:00); each period stays open 2 h; first lesson message inside a period takes the day and cancels the other reminders; days with no lesson in any period are counted as lost (attendance in GET enrollment and chat); reminder 10 min before each period.
- academy.js/styles.css: 3-period form (prominent card until set), status (done / next period / lost day, lost days), classroom board look for the stage.

## v21 — Periods moved to "My courses"
- Room: the periods card and the subscription block are gone; a slim line (days left, messages, link to My courses) stays.
- Plans step: the learner picks the 3 daily periods in the same screen as the plan; they are kept in localStorage (ll_slots_<enrollment>) and saved right after payment completes (also applied on next My courses / room load).
- My courses: per course, details with subscription, the 3 periods form, today status and lost days. GET /me now returns sched_slots and attendance.
- No DB change, no payment/auth change.

## v22 — Testnet test module for 5 Pioneers + payment safety (TESTNET ONLY)

**Migration to run (replayable): `db/migration-v10-test-module.sql`** — creates `test_testers`, `test_feedback`, `ai_payment_incidents` (RLS on). Not needed on Mainnet: the test module does not exist there, and the code tolerates the tables being absent.

- The module exists only when `PI_NETWORK=testnet` (routes `/api/test/*`, the "Test Testnet" card in the Me tab, owner sections 7-10). On Mainnet these routes answer 404 and the card never shows.
- `GET /api/health` (public): `{ok, network, ai_ready, db, version}` — no secret.
- Subscribing with the AI off answers `503 ai_not_configured` before any row is created; the "S'abonner/Pay" buttons are disabled with a message.
- If Pi completes a payment but the subscription cannot be activated, a row is written in `ai_payment_incidents` and retried at the learner's next sign-in; the owner can press "Revérifier".
- Pending subscriptions older than 30 minutes with no Pi payment id become `cancelled`.
- Logs: `academy-pay approve|complete|cancel <ok|error> <code>` and `academy-pay incident <kind>` (no secret).
- Tester guide: `docs/TESTEURS.md` (also shown in the app, "Guide" button).

Render variables (Testnet) to fill yourself: `PI_NETWORK=testnet`, `GEMINI_API_KEY`, `AI_MODEL`, `ADMIN_USERNAMES`, `PI_API_KEY`, `DATABASE_URL`/Supabase keys, `JWT_SECRET`. Optional: `APP_VERSION`.

## v23 — several Gemini keys

Render variable `GEMINI_API_KEYS` = `key1,key2,key3` (comma separated; each key from its own Google AI Studio project). `GEMINI_API_KEY` still works and is added to the list. A key that answers 429 (quota) is set aside for 5 minutes and the same request goes to the next key. Keys are never logged. Also removes a duplicated copy of `createGeminiClient` in `server/academy/tutor.js` (the later copy was the one in use, so behaviour is unchanged).

## v24 — Testnet "test de réception" (A2U) — TESTNET ONLY

**Migration (replayable, not applied by the code): `db/migration-test-receive.sql`** — tables `test_receive`, `test_receive_settings`, `test_receive_notices` (RLS on).
**Dependency to install:** `npm install @stellar/stellar-sdk` (used only to sign the Testnet transaction; passphrase "Pi Testnet" and Horizon `https://api.testnet.minepi.com` are fixed in code).

Render variables (Testnet, fill them yourself): `TEST_RECEIVE_ENABLED=1`, `PI_API_KEY`, `WALLET_PRIVATE_SEED` (server variable only, never in code/logs/health), optional `TEST_RECEIVE_AMOUNT` (default 0.1, capped at 1 in code), `TEST_RECEIVE_MAX` (default 5). The function is OFF unless all three of `TEST_RECEIVE_ENABLED=1`, `PI_API_KEY` and `WALLET_PRIVATE_SEED` are set, and only exists when `PI_NETWORK=testnet`.

Routes: `GET/POST /api/test/receive`, `GET /api/test/admin/receive`, `POST /api/test/admin/receive/close`. Button "Recevoir mon envoi de test (Testnet)" in the Me card; owner section 11. `/api/health` shows `test_receive: activé|désactivé` on Testnet only.
Locks: this service runs one instance, so "one A2U at a time" and the reservation use an in-process queue; the reservation also runs in one database transaction with `pg_advisory_xact_lock`.
