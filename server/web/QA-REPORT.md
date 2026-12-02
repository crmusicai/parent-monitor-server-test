# QA Report — Web Parent Phase 1 (zero-bug gate)

**Method:** `qa/run-qa.js` — headless Chrome (Chrome for Testing 158 +
puppeteer-core) driving the real UI in demo mode (`?demo=1`, the fake
transport speaks the exact protocol shapes). Every page, button and flow
below was clicked through by script; console/page errors were collected
for the whole run; layout overflow was measured at 360 / 390 / 420 px.
Screenshots: `shots/`, 19 pages at 390×844, captured during the same run.
Re-run any time with `node qa/run-qa.js`.

**Result: 45 / 45 checks passed, 0 console errors, 0 page errors.**
(Phase-1 baseline. After the owner's design corrections the battery
stood at 47/47; the 2026-12-02 fix round below brought it to 53/53.)

## Addendum — fix round 2026-12-02 (owner field reports 19:33–19:36)

**Result: 53 / 53 checks passed, 0 console errors, 0 page errors.**
New checks, all PASS:
- License page: the WhatsApp button opens an `https://wa.me/8801713439594…`
  URL (never a `whatsapp://` scheme URL — that is what died inside the
  shell WebView with ERR_UNKNOWN_URL_SCHEME).
- Shell downloads (Fix 1): with a stubbed `window.FCNative.saveBase64`
  injected before load, `FC.inShell()` is true and BOTH the Contacts
  PDF export (`contacts-export.pdf`, `application/pdf`, base64 decodes
  to a real `%PDF`) and the gallery Save (`IMG_2026.jpg`, `image/jpeg`)
  route through the bridge with non-empty payloads — the exact path the
  Android shell takes. The misleading web success toast ("PDF
  downloaded") is verified suppressed in shell mode; the native side
  confirms with the file name + a tap-to-open notification instead.
- The pre-existing browser-mode download checks (real `%PDF` files and
  the photo file landing via the browser download path) still pass —
  the browser fallback in `downloadBlob` is unchanged.

## Addendum — v3.1.2 round 2026-12-02 (screen engine rebuild + network resilience + Addition 2 downloads)

**Result: 55 / 55 checks passed, 0 console errors, 0 page errors.**
Owner verdict on v3.1.1: downloads STILL vanished on his real phone —
UI said "saved", no file, no notification. Root causes found on the
device path (the stubbed QA had been testing a different function
than the phone executed):
- TWO `downloadBlob` implementations competed: `config.js`'s and one
  ShellActivity's bootstrap injected into every page. The phone ran
  the shell's; the QA tested this file's. The shell override is now
  REMOVED — `config.js` is the single download implementation.
- The shell path pushed one multi-MB base64 string per file through
  the bridge and claimed success when `write()` returned — no
  verification of what actually landed.
- The save notification used a DEFAULT-importance channel (importance
  locks at channel creation) and the shell never requested
  POST_NOTIFICATIONS, which Android 13+ requires — notifications were
  silently suppressed, matching the "no notification" symptom exactly.

New checks, all PASS:
- Chunked protocol: a 1,200,000-byte synthetic blob goes through
  `saveBegin` → 7 ordered `saveChunk` calls → `saveFinish`; the
  reassembled base64 decodes to bytes whose SHA-256 equals the source
  blob's hash.
- The PDF export and gallery Save (both < 200 KB) still route through
  the single-shot `saveBase64`, now backed natively by the same
  verified write (MediaStore SIZE query must match before any success
  is claimed; failures delete the pending row and toast the failure).
Native-side guarantees (code, verified by inspection + dex markers):
HIGH-importance channel `fc_downloads_v2`, POST_NOTIFICATIONS
requested at shell startup, and the same notification fires for
DownloadManager (http) downloads via a completion receiver.

## Flows verified (all PASS)
- Auth: login page renders; Log In ⇄ Create Account toggle swaps fields
  and button labels exactly like AuthActivity; login reaches the hub.
- Hub: child card (name, Online pill, 84% battery ring, Audio/Video/Chat
  pills); trial strip "Free Trial · 15h 46m left" + ACTIVATE; Media and
  Device Data orbs show the lock badge in trial; new **Screen** orb
  present; Refresh / Log Out bar.
- Popup cards: panel NOTICE card (gold border, URL in the body extracted
  into a 3D "▶ WATCH VIDEO" button, raw URL hidden) and UPDATE card both
  render; ✕ dismisses the update (per version), OK dismisses the notice.
- Shell handoffs: Audio pill and Live Listen orb produce the handoff
  (`window.FC_SHELL.open` when present; "Opens in the app" toast here).
- "+" menu: both "Add by Phone Number" and "Create Invite Link" present.
- Invite dialog: empty state text matches the app; Create New produces a
  `/join/…` URL; Copy writes the exact link to the clipboard; Share is
  wired (Web Share API, clipboard fallback); Revoke returns to the
  empty state.
- Add by Phone Number: valid number completes and closes the dialog.
- License gate: tapping locked Media routes to the License page.
- License page (trial): status card, Device ID with working COPY
  (clipboard verified, `PC-XXXX-XXXX`), key entry + ACTIVATE LICENSE,
  amber CONTACT and WhatsApp-green buttons. After activation: status
  flips to "Active — 1 Month", **key box disappears** (owner rule), and
  the hub locks are gone on return.
- Device Data (via `data_request` over the hub socket, incl. the
  "Waking the phone…" pending state): Contacts, Call List and SMS tabs
  all load and render the fetched rows.
- **PDF exports:** Contacts, Call List and SMS each download a real file
  whose bytes start with `%PDF` (client-side generator, full list).
- Gallery: 3-column grid renders thumbnails; **every photo has a Save
  button and the download produces the actual JPEG file**; tapping a
  photo streams the full photo through the chunked `photo` request
  (3 chunks in demo) into a viewer whose Save also downloads.
- Location: coordinates, accuracy, time, online state and battery shown;
  "Open in Google Maps" wired.
- Chat: history renders with reply quote, ✓✓ Seen ticks and the photo
  message (fetched via `GET /api/media/:id`); sending shows the own
  bubble immediately; an incoming `chat_msg` (demo child reply) appends
  live; chat list page renders with last-message previews.
- Alerts: events load from `GET /api/children/:id/events`.
- Settings: account name/phone, license status line, Device ID, server;
  Log Out returns to the auth page and clears the session.
- Layout: **zero horizontal overflow at 360, 390 and 420 px** (hub).
- Errors: **zero** console errors, page errors and failed requests
  across the entire run.

## Bugs found by the gate and fixed during this phase
1. Clipboard writes silently failed without document focus (invite Copy,
   Device ID Copy) → added a `copyText()` helper with a legacy
   textarea/`execCommand` fallback; all copy buttons use it.
2. The toast overlay intercepted taps on bottom-sheet buttons →
   toast is now `pointer-events:none` (it is a notification, never a
   control).
3. `hidden` attribute was overridden by `.btn{display:flex}` (the
   gallery's PDF button and "Load more" could not be hidden) → global
   `[hidden]{display:none!important}`.
4. Missing favicon caused a 404 console error → inline SVG favicon.

## Not covered / flagged (not invented)
- **Live test-server end-to-end:** no live test account credentials were
  available in this phase, so live mode is verified by code-level
  protocol parity with Api.kt/HubService.kt/server.js only; the full
  click-through ran against the demo transport (identical shapes).
  First live smoke test should use a TEST parent account when the owner
  provides one.
- **Device ID in live mode:** the Android device code is derived from
  ANDROID_ID (LicenseCore), which a web page cannot read. Phase 1 falls
  back to a persistent locally generated `PC-XXXX-XXXX` code so the
  license flow can be reviewed; the Phase-2 shell must inject
  `window.FC_DEVICE_ID` (already supported) for real panel records.
- **Chat photo/file sending** from the parent is not in the Android
  app's web-parity scope for Phase 1 (the app sends media via native
  pickers); the web chat sends text and renders incoming photo/file
  messages. Media upload (`POST /api/media`) is mapped in the README
  for Phase 2 if wanted.
- **PIN lock** (PinLockActivity) is a shell responsibility in the
  web-parent design and is not re-implemented in the web layer.
