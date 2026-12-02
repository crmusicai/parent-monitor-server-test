# Family Call — Web Parent (Phase 1)

Plain HTML/CSS/JS, no build step. Mobile-first; designed to live inside
the Phase-2 shell app's WebView. Open `index.html` in any browser.

**Demo mode:** append `?demo=1` — a fake transport with the exact wire
shapes of the real protocol and realistic data (one INFINIX Infinix
X6880 child, trial license, sample contacts/calls/SMS/gallery/chat).
Never the default. In demo mode any password of 6+ characters logs in,
and any license key activates (the fake panel then remembers it).

**Server base:** defaults to the TEST server
`https://parent-monitor-server-test.onrender.com`. Override with
`window.FC_SERVER_BASE` (shell) or `localStorage fc_server_base`.
Production is never contacted by default.

## Protocol map (mirrors the Android parent app, premium v3.0 tree)

### REST — `Api.kt`, Bearer `Authorization: Bearer <token>`
| Call | Use |
|---|---|
| `POST /api/parents/register` `{name, phone, password}` → `{token, name?}` | Register |
| `POST /api/parents/login` `{phone, password}` → `{token, name?}` | Login (401 wrong credentials, 409 duplicate on register) |
| `GET /api/children` → array or `{children:[…]}` | Child list: `id, name, model, online, lastSeen, battery, permissions, lastLocation{lat,lng,ts,accuracy}` |
| `POST /api/children/add-by-number` `{number}` | Add Family by number (404 unregistered, 409 other parent) |
| `DELETE /api/children/:id` | Remove (unbind) |
| `GET /api/children/:id/events` → array or `{events:[…]}` | Alerts page |
| `GET /api/invite` → invite object / `{invite}` / null | Current invite |
| `POST /api/invite` / `DELETE /api/invite` | Create / revoke invite (`{token, code, url, expiresAt}`) |
| `GET /api/chat/:childId` → array or `{messages:[…]}` | Chat history (`id, fromRole, kind, body, mediaId, ts, replyTo, replySnippet, read, clientId`) |
| `POST /api/chat/read` `{childId}` | Mark pair read |
| `GET /api/media/:mediaId` (Bearer) → bytes | Chat photo download |

### Hub WebSocket — `HubService.kt`
`wss://<base>/ws?role=parent&token=<urlencoded token>`, JSON messages:

- Send: `{type:"chat_send", childId, kind, body, mediaId?, replyTo?, clientId?}`,
  `{type:"typing", childId, on}`.
- Receive: `{type:"chat_msg", …same fields as history}`,
  `{type:"chat_read"}`, `{type:"typing", childId, on}`.
- Data sections (2026-11-06): send
  `{type:"data_request", reqId, childId, section, page}` with
  `section ∈ contacts|calls|sms|gallery`, or
  `{…, section:"photo", photoId}` for one full photo.
  Receive `{type:"data_pending", reqId}` (child being woken),
  `{type:"data_error", reqId, reason}` with reason ∈
  `permission|permission_photos|offline|timeout|forbidden|not_found`,
  and `{type:"data_response", reqId, items?, hasMore?, error?}` for lists —
  item fields: contacts `{name, number}`; calls `{name, number, type,
  date, durationSec}`; sms `{address, body, date, type}`; gallery
  `{id, thumb(base64 jpeg), date}`. Photo answers stream
  `{chunk, totalChunks, data(base64), name, mime}` until the last chunk.
  Client timeout 90 s (server inflight timeout is 120 s).

### License panel — `OnlineLicense.kt`
`POST https://crdigitalnetwork.com/fc-license/api.php`
`{device_id, client_version, version_code, app:"parent", license_key?}` →
`{ok, status, is_activated, plan_code, period_start_utc,
effective_expires_utc, remaining_seconds, server_time_utc,
offline_grace_seconds, rsa_signature, notice{id,title,body},
update{latest_code, apk_url, note}, update_available}` or
`{error_code:"DEVICE_BANNED_BY_ADMIN"}`.
The response signature is verified in the browser with WebCrypto
(RSASSA-PKCS1-v1_5 + SHA-256 over
`FC_V1_TOKEN|device_id|server_time|period_start|expires|remaining|isAct|grace`)
using the same public key the app embeds; unverified answers are ignored,
exactly like the app. Gates: Location/Listen/Camera/Screen open while
activated **or** in trial; Contacts/Call List/SMS/Gallery (and their PDF
exports) only when activated. Once activated, the key-entry box is hidden
(owner rule 2026-12-02).

### Shell handoff (Phase 2)
Native surfaces stay native. Web buttons for Audio/Video calls, Live
Listen, Camera and Screen carry `data-shell` attributes and call
`shellHandoff(action, {childId, media})`, which invokes
`window.FC_SHELL.open(action, payload)` when the shell provides it and
otherwise shows an "Opens in the app" toast. The shell may also inject
`window.FC_DEVICE_ID` (the real ANDROID_ID-derived device code) and
`window.FC_SERVER_BASE` before load.

## Part D exports
- Gallery: every photo has a Save button; the full photo is fetched via
  the chunked `photo` data request and downloaded as a file. Tapping a
  photo opens a viewer with its own Save button.
- Contacts / Call List / SMS: "Download PDF" generates a real multi-page
  PDF of the full fetched list client-side (`js/pdf.js`, dependency-free)
  and downloads it.

## Files
```
index.html            css/app.css
js/config.js          config, store, device id, utilities, shell handoff
js/pdf.js             minimal PDF writer (Helvetica text layout)
js/api.js             REST + Hub WebSocket + license client (RSA verify)
js/demo.js            ?demo=1 fake transport (same wire shapes)
js/app.js             router + all pages
qa/run-qa.js          headless-Chrome click-through (zero-bug gate)
qa/qa-results.json    last QA run, machine-readable
shots/                19 screenshots at 390×844 from the QA run
```
