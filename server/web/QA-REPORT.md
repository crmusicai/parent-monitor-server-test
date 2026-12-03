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

## Addendum 2026-12-03 — Step 2 + prices + contact removal (parent v3.1.6-webtest round)

- License page: the website CONTACT button is removed (owner order) —
  WhatsApp is the only contact route; new QA check asserts no
  #lic-contact element and no crdigitalnetwork.com/contact in the page.
- License page: plan price list is now four coloured boxes (2x2 grid) —
  1 Month blue $10 ($10/month, $120/year), 3 Months emerald $24
  ($8/month, SAVE 20%, $96/year), 6 Months violet $43 ($7.17/month,
  SAVE 28%, $86/year), 1 Year gold $69 ($5.75/month, SAVE 43%,
  $69/year, BEST VALUE). Prices are owner-final (2026-12-03).
- The WhatsApp prefilled message carries the Device ID, the full plan
  list with prices + save notes, and an "I want:" line; QA decodes the
  opened wa.me URL and asserts every line.
- Full run after the changes: **58/58 PASS**, zero console/page errors.

## Addendum 2026-12-03 — Online payments (parent v3.1.7-webtest / admin v1.2 round)

- License page: the four plan boxes are now tappable — a tap opens the
  payment-method chooser (USDT (BEP20) — automatic / bKash — Send
  Money). The boxes, prices and the WhatsApp route are unchanged.
- USDT screen (demo transport mirrors api.php pay_create/pay_status):
  EXACT unique amount + wallet address with COPY, BEP20-only and
  internal-transfer warnings, the "You will receive" fee instruction,
  reserved-time countdown and a "Waiting for your payment…" status
  polled every 20 s; expired and paid states have their own screens
  (WhatsApp fallback with "your money is never lost" + Create a new
  one; paid → DONE refreshes the license).
- bKash screen (bkash_quote / bkash_claim / bkash_status): mockup
  layout — pink header, plan chip, big taka amount at the live
  Binance rate ("Binance rate: $1 = ৳131.60" in demo), grouped bKash
  number with COPY, 4 steps, TrxID (auto-uppercase) + sender-number
  form, SUBMIT FOR APPROVAL → "Waiting for approval…" status polled
  every 30 s; approved/rejected states included.
- The license page's 20 s repaint ticker now skips while a payment
  screen owns #lic-box (window._payOpen) and payment timers stop on
  route change / Back.
- Six new QA checks (chooser opens; USDT screen contents; Back
  returns to the license page; bKash figures; submit enable +
  TrxID uppercase; claim lands on waiting-for-approval). Demo
  transport gained Demo.payAction with the exact panel shapes.
- Full run after the changes: **64/64 PASS**, zero console/page errors.
  js/app.js + js/api.js + js/demo.js + js/config.js synced
  byte-identical into number-staging/server/web/ and
  web-build-2026-12-02/test-deploy/server/web/.

## Addendum 2026-12-03 (2) — Fixed-size lock, fixed bKash rate ৳127, malformed-payload fix, full audit

- **Fixed-size lock (owner order):** viewport meta now
  `width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover`;
  CSS adds `overscroll-behavior:none` (html,body),
  `touch-action:manipulation` and `-webkit-text-size-adjust:100%`
  (body) — no visual change; js/app.js installs a `lockZoom()` guard
  at boot (gesturestart + multi-touch touchmove + dblclick
  preventDefault; one-finger scroll untouched). 4 new QA checks prove
  the meta, the computed CSS, two-touch prevented / one-touch free,
  and window scroll on a long page.
- **bKash rate FIXED at ৳127/$1 (owner order):** no live fetch on
  customer screens. Each license plan box shows its bKash line
  (exact ×127, no rounding): ৳1,270 / ৳3,048 / ৳5,461 / ৳8,763.
  The bKash flow's rate line reads "Rate: $1 = ৳127 (fixed rate)";
  "Binance rate" wording and the "current rate" spinner text are
  gone. Demo transport mirrors the fixed rate. The earlier
  addendum's demo figure (৳131.60 / Tk 3,160) is superseded.
- **FIELD DEFECT fixed (owner-found):** the old live panel answers
  bkash_quote/pay_create with a license-check JSON (ok:true, no
  payment fields); the flows rendered taka 0 / blank rate / an
  undefined number whose COPY copied "undefined". Both flows now
  validate the payload before rendering (bKash: taka > 0 and number
  digits match /^01\d{9}$/; USDT: amount > 0 and address matches
  /^0x[0-9a-fA-F]{40}$/) and fall back to the existing error card
  with TRY AGAIN. 2 new QA checks stub the malformed response and
  assert the error card + no COPY button (shots/20-pay-bkash-malformed.png).
- **Full page-by-page audit** (qa/audit.js, demo mode, 390×844):
  25/25 routes PASS, 0 failed expectations, 0 console/page errors;
  one screenshot per route in shots/audit-*.png; the written
  checklist is FULL-AUDIT-2026-12-03.md. No defect besides the
  field defect above.
- Full QA run after all changes: **71/71 PASS**, zero console/page
  errors (64 previous + 4 lock + 1 taka-lines + 2 malformed).
- index.html + css/app.css + js/app.js + js/demo.js synced
  byte-identical into number-staging/server/web/ and
  web-build-2026-12-02/test-deploy/server/web/ (diff-verified;
  qa/ and shots/ remain web-parent-only working folders, as before).

## Addendum 2026-12-03 (3) — WebView copy fix + USDT TXID-claim redesign

- **COPY FIX (owner field report — copy buttons did nothing inside
  the Android WebView):** the old `copyText()` awaited
  `navigator.clipboard.writeText` FIRST; by the time it resolved,
  the user-gesture context was gone and the WebView denied it, and
  the legacy fallback textarea was invisible/off-screen — exactly
  what some WebViews refuse to copy from. Reworked in js/config.js:
  (1) the legacy path now runs FIRST and SYNCHRONOUSLY inside the
  click call stack (copyText is no longer an async function): a
  readonly textarea inside the visible viewport, font-size 16px
  (no zoom-on-focus), select + `execCommand('copy')` before any
  await; (2) `navigator.clipboard.writeText` is tried only when the
  legacy attempt failed; (3) if both fail, the value is SELECTED
  where it is displayed (Range selection on the `.devid-row`) and
  the toast honestly says "Press and hold the text to copy" — a
  copy that did not happen is never reported as success. All call
  sites (Device ID, invite link + share fallback, bKash number,
  USDT address) now go through `copyWithToast(text, okMsg, srcEl)`,
  which keeps every success/failure toast accurate. QA proves what
  headless can: the legacy attempt executes synchronously before
  any await (stubbed execCommand), the total-failure path selects
  the value + shows the honest toast, and the invite-link and
  Device ID buttons put the real text on the (headless) clipboard.
  **The final proof of the copy fix is the owner's phone** — the
  WebView that denied the old code is not reproducible headlessly.
- **USDT REDESIGN — TXID claim flow (owner's final decision: clean
  prices, no cents code):** the unique-amount flow is gone (no
  "personal code", no amount COPY, no 24.37-style figures). New
  screen in js/app.js: "Pay with USDT" + plan chip with the CLEAN
  price; address card ("Wallet address — BEP20 network only") with
  ONE labelled "COPY ADDRESS" button; one-line warning strip
  ("Binance: use Withdraw (BEP20) only"); 3 short steps; a TxID
  input (SUBMIT enables only for a 64-hex TxID, optional 0x) that
  posts `usdt_claim`. On entry, `usdt_status` is checked first — an
  existing claim opens its status screen instead (poll ~20 s):
  checking → "Checking your payment… usually a few minutes";
  approved → success + plan Active; admin_review → "Payment
  received — the admin is checking it"; rejected → plain-words
  reason + WhatsApp + PAY AGAIN. Error codes INVALID_TXID /
  DUPLICATE_TXID / CLAIM_ALREADY_OPEN are mapped to plain text.
  The malformed-payload guard philosophy is kept: a legacy-shaped
  `usdt_status` response (ok:true, no claim field) renders the
  clean error card, never a broken screen. Pay client in js/api.js
  now exposes `usdtClaim` / `usdtStatus` (pay_create / pay_status
  removed); js/demo.js mirrors the contract (demo claim: checking →
  approved after two status polls). Plan boxes and the method
  chooser are unchanged; the bKash flow is untouched.
- **QA totals:** run-qa.js **80/80 PASS**, zero console/page errors
  (was 71/71). By group: USDT — the 1 old unique-amount check was
  replaced by 8 claim-flow checks (clean screen + no cents code,
  submit disabled → stays disabled on a short TxID → enables on
  64-hex, claim → checking, still checking after one poll, approved
  after the second poll, DONE returns to license) = net +7; copy —
  +2 new checks (synchronous legacy path; failure selection +
  honest toast), and the invite/Device ID copy checks were re-based
  from a writeText spy onto real clipboard reads; malformed — same
  count, the USDT check re-based from pay_create to usdt_status.
  Page-by-page audit (qa/audit.js): **26/26 steps OK** (was 25;
  new pay-usdt-status step), 0 failed expectations, 0 errors.
- js/config.js + js/app.js + js/api.js + js/demo.js and this report
  synced byte-identical into number-staging/server/web/ and
  web-build-2026-12-02/test-deploy/server/web/ (diff-verified).
  NOT deployed anywhere — panel/native untouched.

## Addendum 2026-12-03 (4) — Downloads fix: the MediaStore SIZE gate (parent v3.1.10-webtest)

Owner field report 2026-12-03 19:30: in the parent app, Download
buttons exist for Contacts / Call List / SMS (PDF) and Gallery
photos, but NOTHING actually downloads. Owner additions: the SMS
PDF must carry the FULL message bodies, and Contacts / Call List /
SMS PDFs must contain EVERY entry (nothing silently dropped).

- **Coordination / pipeline proof first:** the tree was verified to
  be exactly v3.1.9 state before any change — the only .kt file
  modified after 06:00 in either parent tree is HubService.kt
  (mtime 12:51, byte-identical in both trees, matching the NOTE's
  v3.1.9 entry). A baseline rebuild of the untouched tree produced
  an APK whose EVERY contained file is byte-identical to the
  shipped v3.1.9 (the zip container MD5 differs only by packaging
  metadata). The fix therefore builds as v3.1.10-webtest (vc52).
- **Diagnosis, hop by hop:** every web call site is correct —
  exportPdf builds a real PDF Blob → downloadBlob; gallery Save /
  viewer Save fetch the full photo (chunked data_response assembly)
  → downloadBlob; FC.inShell() truth conditions match what the
  shell injects; ShellActivity has no competing download path
  (blob: anchors die in its DownloadListener, but in-shell saves
  never take that path); gallery bytes DO arrive (the demo/field
  data path is the same one the lists use). Both save paths funnel
  into ONE native function: FCNativeBridge.writeToDownloads.
- **ROOT CAUSE (ShellBridge.kt, shipped in v3.1.2, never
  phone-confirmed since):** after writing the file and clearing
  IS_PENDING, writeToDownloads re-queried the MediaStore row and
  required its SIZE column to equal the expected byte count —
  otherwise it DELETED the file and reported failure. The SIZE
  column is only eventually consistent: on real devices it can
  still read 0/stale in the instant after publish, so the gate
  deleted files whose bytes were already proven complete by the
  stream-copy count. Every in-shell download (PDF single-shot AND
  photo chunked) died at that one gate; on devices whose provider
  updates the column promptly the same build "works", which is why
  it passed every desktop-side check. Two secondary defects in the
  same file: saveBegin keyed pendingSaves by the SANITIZED id while
  saveChunk/saveFinish/saveAbort looked the RAW id up (any altered
  id strands its transfer), and save feedback posted Toasts through
  the activity reference (a finishing activity can take the only
  feedback down with it).
- **Harness reproduction (qa/run-qa.js, new sections):** the old
  shell stub modelled an IDEAL bridge — it could not see this bug.
  A new bridge model implements the EXACT Kotlin semantics in two
  versions (V1 = shipped, V2 = fixed) with the provider SIZE column
  in its two real behaviours (stale / accurate). Results: V1 +
  stale → small PDF save AND 1.2MB chunked save both produce NO
  file + failure (the phone failure, reproduced); V1 + accurate →
  succeeds (proves the gate is device-dependent); V2 + stale →
  both saves succeed with SHA-256 identical bytes; V2 + a genuinely
  truncated store → still fails honestly (no file, failure toast);
  V1 strands an id the sanitizer alters, V2 does not. UI-level:
  the real Contacts PDF export and gallery Save, driven through
  the V2 model under the hostile (stale) provider, land as files
  (%PDF-verified).
- **The fix (shell, ShellBridge.kt, byte-identical in both parent
  trees):** the SIZE-column gate is replaced by a READ-BACK of the
  published item's bytes (count must equal the expected byte
  count); the stream-copy count check is kept; the write/update
  steps are exception-guarded so a mid-write failure deletes the
  pending row instead of leaking it; the display name is queried
  alone (cosmetic, with fallback); transfer-id keying is unified
  through one saveId() helper; reportSave/toastSaveFailed post
  through the application context. Dex contrast: v3.1.9's
  writeToDownloads contains 0 openInputStream calls; v3.1.10's
  contains the read-back.
- **Completeness caps found & fixed (Addition 2):**
  1. WEB export (the real truncation): exportPdf exported only
     state.items — the pages the user had loaded with "Load more"
     (first page = 100 entries). FIXED in js/app.js: the export now
     pages through the child itself (Hub.dataRequest page 0.. until
     hasMore is false; 500-page / 50,000-entry safety stop) and
     builds the PDF from the full set. Harness proof with a
     synthetic paged source: 500 contacts → PDF contains all 500;
     1000 call entries → all 1000; 300 SMS → all 300.
  2. CHILD SMS reader: the body was cut at 500 chars
     (DataSections.readSms `.take(500)`). FIXED in child source
     (both child trees) — full body now returned. ⚠️ The child was
     NOT rebuilt in this round (report-first rule): the fix ships
     with the next child build; until then SMS bodies over 500
     chars are still cut on the phone. The web/PDF hops pass a
     ~900-char body whole (harness-proven, ENDTAIL900 marker).
  3. Child list readers page at 100 (gallery 24) over the FULL
     cursor with hasMore — paging, not truncation. Server relay
     forwards data_response items verbatim — no cap found. pdf.js
     iterates and wraps every row — no row cap.
- **SMS chain verdict (Addition 1):** child reader returns
  {address, body, date, type} (body full after the fix above);
  server relay passes items verbatim; the web SMS tab displays the
  body; the PDF's Message column carries s.body. Per message the
  PDF shows Direction, Number, Date & Time, full Message.
  Contacts PDF fields: Name, Number (the child returns exactly
  those two — complete). Call List PDF fields: Name / Number
  (combined), Type, Date & Time, Duration (all child fields used).
  ⚠️ KNOWN LIMITATION, not silently swallowed: pdf.js writes
  base-14 Helvetica and pdfEscape strips every non-Latin character
  — a Bengali SMS body would come out empty in the PDF. Fixing
  that needs embedded-font PDF generation; flagged for a separate
  round, NOT fixed here.
- **QA totals:** run-qa.js **98/98 PASS** (was 80/80; +18 checks:
  8 bridge-model, 3 UI-through-fixed-bridge, 7 completeness),
  zero console/page errors. Page-by-page audit (qa/audit.js):
  **26/26 steps OK**, 0 failed expectations, 0 errors (unchanged).
- **Build:** dist/FamilyCallParent-v3.1.10-webtest.apk —
  com.crdigital.parentmonitor.test, vc52, 3.1.10-webtest,
  17,261,944 B, MD5 66246232cbd870b74f32ecb77e83f245, signer
  SHA-256 84b783e91a686756eb6cd80640312eda82372296c5fb5fc6f4af8c9b40f40044
  (== v3.1.9's). build.gradle bumped to 52 / 3.1.10-webtest in both
  parent trees. js/app.js synced byte-identical into
  number-staging/server/web/ and
  web-build-2026-12-02/test-deploy/server/web/ (diff-verified).
  NOT deployed, NOT uploaded — the owner's phone test (install
  v3.1.10 over v3.1.9, export a PDF, save a photo, confirm both
  land in Downloads) is the remaining gate.
