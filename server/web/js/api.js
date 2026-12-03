/* Protocol client — mirrors the Android parent app exactly:
   - REST (Api.kt): Bearer token, JSON bodies, {error} on failure.
   - Hub WebSocket (HubService.kt): <base>/ws?role=parent&token=…
     chat_send / chat_msg / typing, data_request / data_response /
     data_pending / data_error.
   - License panel (OnlineLicense.kt): POST device_id… → signed status,
     notice, update. Signature verified with WebCrypto (RSASSA-PKCS1-v1_5
     + SHA-256 over the FC_V1_TOKEN canonical string) using the same
     public key the app embeds. */
'use strict';

class ApiError extends Error {
  constructor(code, msg) { super(msg); this.code = code; }
}

async function httpJson(path, { method = 'GET', body = null, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth && store.token) headers['Authorization'] = 'Bearer ' + store.token;
  let res;
  try {
    res = await fetch(FC.serverBase + path, {
      method, headers, body: body ? JSON.stringify(body) : undefined
    });
  } catch (e) {
    throw new ApiError(0, 'Cannot reach the server — check your internet and try again');
  }
  const text = await res.text();
  let json = {};
  try { json = text ? JSON.parse(text) : {}; } catch (e) { json = {}; }
  if (!res.ok) throw new ApiError(res.status, json.error || ('HTTP ' + res.status));
  return { json, text };
}
/* Api.kt getRawArray: lists arrive as bare arrays or wrapped objects. */
async function httpArray(path, key) {
  const headers = {};
  if (store.token) headers['Authorization'] = 'Bearer ' + store.token;
  let res;
  try { res = await fetch(FC.serverBase + path, { headers }); }
  catch (e) { throw new ApiError(0, 'Cannot reach the server — check your internet and try again'); }
  const text = await res.text();
  if (!res.ok) {
    let err = 'HTTP ' + res.status;
    try { err = JSON.parse(text).error || err; } catch (e) {}
    throw new ApiError(res.status, err);
  }
  const t = (text || '').trim();
  if (t.startsWith('[')) { try { return JSON.parse(t); } catch (e) { return []; } }
  try { const j = JSON.parse(t); return j[key] || []; } catch (e) { return []; }
}

const Api = {
  /* ---- auth (Api.kt register/login) ---- */
  async register(name, phone, password) {
    if (FC.demo) return Demo.register(name, phone, password);
    const { json } = await httpJson('/api/parents/register',
      { method: 'POST', body: { name, phone, password }, auth: false });
    return json; // {token, name?}
  },
  async login(phone, password) {
    if (FC.demo) return Demo.login(phone, password);
    const { json } = await httpJson('/api/parents/login',
      { method: 'POST', body: { phone, password }, auth: false });
    return json;
  },

  /* ---- children ---- */
  async listChildren() {
    if (FC.demo) return Demo.listChildren();
    const arr = await httpArray('/api/children', 'children');
    return arr.map(c => ({
      id: c.id || '', name: c.name || '', model: c.model || '',
      online: !!c.online, lastSeen: parseTs(c.lastSeen),
      battery: (c.battery === undefined || c.battery === null) ? -1 : c.battery,
      permissions: c.permissions || null,
      lastLocation: c.lastLocation || null
    }));
  },
  displayName(kid) { return (kid.name && kid.name.trim()) || kid.model || 'Family device'; },
  async addChildByNumber(number) {
    if (FC.demo) return Demo.addChildByNumber(number);
    const { json } = await httpJson('/api/children/add-by-number',
      { method: 'POST', body: { number } });
    return json;
  },
  async deleteChild(id) {
    if (FC.demo) return Demo.deleteChild(id);
    const { json } = await httpJson('/api/children/' + encodeURIComponent(id), { method: 'DELETE' });
    return json;
  },
  async listEvents(id) {
    if (FC.demo) return Demo.listEvents(id);
    const arr = await httpArray('/api/children/' + encodeURIComponent(id) + '/events', 'events');
    return arr.map(e => ({ ts: parseTs(e.ts), type: e.type || '', detail: e.detail || '' }));
  },

  /* ---- invite (SPEC-V2 §4) ---- */
  async getInvite() {
    if (FC.demo) return Demo.getInvite();
    const headers = {};
    if (store.token) headers['Authorization'] = 'Bearer ' + store.token;
    const res = await fetch(FC.serverBase + '/api/invite', { headers });
    const text = await res.text();
    if (!res.ok) {
      let err = 'HTTP ' + res.status;
      try { err = JSON.parse(text).error || err; } catch (e) {}
      throw new ApiError(res.status, err);
    }
    const t = (text || '').trim();
    if (!t || t === 'null') return null;
    let json; try { json = JSON.parse(t); } catch (e) { return null; }
    if (json.invite === null && !json.token) return null;
    return parseInvite(json.invite || json);
  },
  async createInvite() {
    if (FC.demo) return Demo.createInvite();
    const { json } = await httpJson('/api/invite', { method: 'POST', body: {} });
    return parseInvite(json.invite || json);
  },
  async revokeInvite() {
    if (FC.demo) return Demo.revokeInvite();
    const { json } = await httpJson('/api/invite', { method: 'DELETE' });
    return json;
  },

  /* ---- chat ---- */
  async chatHistory(childId) {
    if (FC.demo) return Demo.chatHistory(childId);
    const arr = await httpArray('/api/chat/' + encodeURIComponent(childId), 'messages');
    return arr.map(m => ({
      id: m.id || '', fromRole: m.fromRole || '', kind: m.kind || 'text',
      body: m.body || '', mediaId: m.mediaId ?? null, ts: parseTs(m.ts),
      replyTo: m.replyTo ?? null, replySnippet: m.replySnippet ?? null,
      read: !!m.read, clientId: m.clientId || ''
    }));
  },
  async markChatRead(childId) {
    if (FC.demo) return Demo.markChatRead(childId);
    const { json } = await httpJson('/api/chat/read', { method: 'POST', body: { childId } });
    return json;
  },
  async downloadMedia(mediaId) {
    if (FC.demo) return Demo.downloadMedia(mediaId);
    const headers = {};
    if (store.token) headers['Authorization'] = 'Bearer ' + store.token;
    const res = await fetch(FC.serverBase + '/api/media/' + encodeURIComponent(mediaId), { headers });
    if (!res.ok) throw new ApiError(res.status, 'media download failed');
    return res.blob();
  }
};

function parseInvite(inv) {
  if (!inv || !inv.token) return null;
  return {
    token: inv.token, code: inv.code || '',
    url: inv.url || (FC.serverBase + '/join/' + inv.token),
    expiresAt: parseTs(inv.expiresAt)
  };
}

/* ---------------- Hub WebSocket (HubService.kt) ---------------- */
const Hub = {
  ws: null, connected: false, retryMs: 1500, stopped: true,
  listeners: new Map(), // type -> Set<fn>
  on(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set());
    this.listeners.get(type).add(fn);
    return () => this.listeners.get(type)?.delete(fn);
  },
  emit(type, msg) {
    (this.listeners.get(type) || []).forEach(fn => { try { fn(msg); } catch (e) {} });
    (this.listeners.get('*') || []).forEach(fn => { try { fn(msg); } catch (e) {} });
  },
  start() {
    if (FC.demo) { Demo.hubStart(this); return; }
    this.stopped = false;
    this.connect();
  },
  stop() {
    this.stopped = true;
    if (FC.demo) { Demo.hubStop(this); return; }
    try { this.ws && this.ws.close(); } catch (e) {}
    this.ws = null; this.connected = false;
  },
  connect() {
    if (this.stopped || !store.token) return;
    const url = FC.wsBase + '/ws?role=parent&token=' + encodeURIComponent(store.token);
    let ws;
    try { ws = new WebSocket(url); } catch (e) { this.schedule(); return; }
    this.ws = ws;
    ws.onopen = () => { this.connected = true; this.retryMs = 1500; this.emit('_open', {}); };
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m && m.type) this.emit(m.type, m);
    };
    ws.onclose = () => { this.connected = false; this.emit('_close', {}); this.schedule(); };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  },
  schedule() {
    if (this.stopped) return;
    const d = this.retryMs;
    this.retryMs = Math.min(this.retryMs * 2, 60000);
    setTimeout(() => this.connect(), d);
  },
  send(obj) {
    if (FC.demo) return Demo.hubSend(this, obj);
    if (!this.ws || this.ws.readyState !== 1) return false;
    try { this.ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
  },
  chatSend(childId, kind, body, { mediaId = null, replyTo = null, clientId = null } = {}) {
    const j = { type: 'chat_send', childId, kind, body };
    if (mediaId) j.mediaId = mediaId;
    if (replyTo) j.replyTo = replyTo;
    if (clientId) j.clientId = clientId;
    return this.send(j);
  },
  typing(childId, on) { return this.send({ type: 'typing', childId, on }); },

  /* data_request with reqId correlation (DataActivity.kt):
     resolves {items, hasMore} / {photo:{blob,name}}; status callbacks
     mirror the app's states (pending → "Waking the phone…"). */
  dataRequest({ childId, section, page = 0, photoId = null, onStatus = null, timeoutMs = 90000 }) {
    return new Promise((resolve, reject) => {
      const reqId = Math.random().toString(36).slice(2, 14);
      const chunks = [];
      let total = 1, done = false;
      let offResp = () => {}, offErr = () => {}, offPend = () => {};
      const finish = (fn, val) => {
        if (done) return; done = true;
        offResp(); offErr(); offPend(); clearTimeout(timer);
        fn(val);
      };
      const timer = setTimeout(() =>
        finish(reject, new ApiError(0, 'timeout')), timeoutMs);
      offResp = this.on('data_response', m => {
        if (m.reqId !== reqId) return;
        if (m.error) return finish(reject, new ApiError(0, m.error));
        if (section === 'photo') {
          if (typeof m.data === 'string' && m.data) chunks[m.chunk || 0] = m.data;
          total = m.totalChunks || 1;
          if (onStatus) onStatus('photo', { chunk: m.chunk || 0, total });
          if ((m.chunk || 0) >= total - 1) {
            const b64 = chunks.join('');
            const bin = atob(b64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            finish(resolve, { blob: new Blob([bytes], { type: m.mime || 'image/jpeg' }), name: m.name || 'Photo' });
          }
        } else {
          finish(resolve, { items: m.items || [], hasMore: !!m.hasMore });
        }
      });
      offErr = this.on('data_error', m => {
        if (m.reqId !== reqId) return;
        finish(reject, new ApiError(0, m.reason || 'error'));
      });
      offPend = this.on('data_pending', m => {
        if (m.reqId === reqId && onStatus) onStatus('pending');
      });
      const req = { type: 'data_request', reqId, childId, section, page };
      if (photoId) req.photoId = photoId;
      if (!this.send(req)) finish(reject, new ApiError(0, 'offline'));
    });
  }
};

/* ---------------- License panel (OnlineLicense.kt) ---------------- */
const FC_PUBKEY_B64 =
  'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAuIIIt2vrDwQKRXbJrU1+uN6+olMWNuUCkQG8bC9QB8iz16+' +
  '34+fjmWzR2SyUvbYETuH6Zdugvs38L+Ll1y/holUIcAA3b1S2+ExJthLZWur7dEbUnD2b0ZIvITok261pckF6pgfjdFTp/' +
  'qeAp1W0UxQ6AsEpMKoUB215w14lirnVAkapCBzT85d6NIa8WRGxDQFaUZvRYMIFrcG32P0V1IbcF8d+p+n5vfqS6ZOjK8+' +
  'qlkmAWZ5qfoRgbYAz0PhpZ0LEmC+bOzzEYDVKv8a3PulfvE66wEreGVgpNNWZ5OfBvGMyT2ASGNZyMhI0wIgNG2ZH4CrFKifWOeVzhtbRfQIDAQAB';

function b64ToBytes(b64) {
  const bin = atob(b64.replace(/\s/g, ''));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function verifyLicenseToken(o) {
  try {
    const canonical = ['FC_V1_TOKEN', o.device_id, o.server_time_utc, o.period_start_utc,
      o.effective_expires_utc, o.remaining_seconds, o.is_activated ? 1 : 0,
      o.offline_grace_seconds ?? 43200].join('|');
    const key = await crypto.subtle.importKey('spki', b64ToBytes(FC_PUBKEY_B64),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key,
      b64ToBytes(o.rsa_signature || ''),
      new TextEncoder().encode(canonical));
  } catch (e) { return false; }
}

const License = {
  _cache: null,
  /* Status shape mirrors OnlineLicense.Status + notice/update extras. */
  async check(licenseKey = '') {
    if (FC.demo) { this._cache = Demo.licenseCheck(licenseKey); return this._cache; }
    const body = {
      device_id: deviceId(), client_version: FC.clientVersion,
      version_code: FC.versionCode, app: 'parent'
    };
    if (licenseKey) body.license_key = licenseKey;
    let o;
    try {
      const res = await fetch(FC.licenseApi, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      o = await res.json();
    } catch (e) { return this.cached(); }
    if (o && o.error_code === 'DEVICE_BANNED_BY_ADMIN') {
      this._cache = { known: true, word: 'banned', activated: false, plan: '',
        remainingSec: 0, expiresUtc: 0, notice: null, update: null, updateAvailable: false,
        screenFreeTotalSec: 300, screenUsedSec: 0, screenLocked: false };
      return this._cache;
    }
    if (!o || !o.ok) return this.cached();
    if (!(await verifyLicenseToken(o))) return this.cached(); // unverified → ignore, like the app
    const st = {
      known: true,
      word: o.status || 'unknown',
      activated: !!o.is_activated,
      plan: o.plan_code || '',
      remainingSec: o.remaining_seconds || 0,
      expiresUtc: o.effective_expires_utc ? o.effective_expires_utc * 1000 : 0,
      notice: o.notice && o.notice.id ? { id: o.notice.id, title: o.notice.title || '', body: o.notice.body || '' } : null,
      update: o.update ? { latestCode: o.update.latest_code || 0, apkUrl: o.update.apk_url || '', note: o.update.note || '' } : null,
      updateAvailable: !!o.update_available,
      /* Live Screen trial budget (panel, 2026-12-04): total free
         seconds, seconds already used, and the panel's lock verdict.
         Older panels omit the fields — defaults keep Screen open. */
      screenFreeTotalSec: o.screen_free_total_seconds ?? 300,
      screenUsedSec: o.screen_used_seconds ?? 0,
      screenLocked: !!o.screen_locked,
      checkedAt: Date.now()
    };
    if (st.word === 'trial' && st.remainingSec <= 0) st.word = 'expired';
    this._cache = st;
    try { localStorage.setItem('fc_license_cache', JSON.stringify(st)); } catch (e) {}
    return st;
  },
  cached() {
    if (this._cache) return this._cache;
    try {
      const raw = localStorage.getItem('fc_license_cache');
      if (raw) {
        const st = JSON.parse(raw);
        // Recompute remaining against the cached expiry, like the app.
        if (st.expiresUtc) st.remainingSec = Math.max(0, Math.floor((st.expiresUtc - Date.now()) / 1000));
        if (st.word === 'trial' && st.remainingSec <= 0) st.word = 'expired';
        if (st.activated && st.expiresUtc && st.remainingSec <= 0) { st.activated = false; st.word = 'expired'; }
        // Screen-budget fields may be missing in caches written by
        // older builds — fill the defaults (see check()).
        if (st.screenFreeTotalSec == null) st.screenFreeTotalSec = 300;
        if (st.screenUsedSec == null) st.screenUsedSec = 0;
        if (st.screenLocked == null) st.screenLocked = false;
        this._cache = st;
        return st;
      }
    } catch (e) {}
    return { known: false, word: 'unknown', activated: false, plan: '',
      remainingSec: 0, expiresUtc: 0, notice: null, update: null, updateAvailable: false,
      screenFreeTotalSec: 300, screenUsedSec: 0, screenLocked: false };
  },
  /* Gates (OnlineLicense.Status): trial features open while activated
     or in trial; paid features only when activated. */
  trialOpen(st) { return st.activated || st.word === 'trial'; },
  paidOpen(st) { return !!st.activated; },
  /* Live Screen budget gate (2026-12-04): locked when the panel says
     so, or when the used seconds reach the free total — and never
     when activated. The shell enforces the same budget natively; this
     drives the orb's lock badge + countdown label. */
  screenLocked(st) {
    if (!st || st.activated) return false;
    if (st.screenLocked) return true;
    return (st.screenUsedSec || 0) >= (st.screenFreeTotalSec ?? 300);
  },
  screenRemainingSec(st) {
    if (!st || st.activated) return 0;
    return Math.max(0, (st.screenFreeTotalSec ?? 300) - (st.screenUsedSec || 0));
  },
  noticeSeenId() { return Number(localStorage.getItem('fc_notice_seen') || 0); },
  markNoticeSeen(id) { localStorage.setItem('fc_notice_seen', String(id)); },
  dismissedUpdateCode() { return Number(localStorage.getItem('fc_update_dismissed') || 0); },
  dismissUpdate(code) { localStorage.setItem('fc_update_dismissed', String(code)); }
};

/* ---------------- Payments (fc-license api.php, 2026-12-03) --------
   USDT TXID claims (usdt_claim / usdt_status — clean plan price, the
   customer pastes the on-chain TxID and the panel verifies it) and
   bKash one-tap approve (bkash_quote / bkash_claim / bkash_status) —
   the same actions the Android shell's FcPayments.kt calls, on the
   same endpoint with the same device_id. Errors come back as
   { ok:false, error:'CODE' } with a non-200 HTTP status; fetch still
   resolves, so callers read the code from the body. A transport
   failure throws. */
async function payPost(body) {
  if (FC.demo) return Demo.payAction(body);
  const res = await fetch(FC.licenseApi, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return await res.json();
}
const Pay = {
  usdtClaim: (plan, txid) => payPost({ device_id: deviceId(),
    action: 'usdt_claim', plan, txid }),
  usdtStatus: () => payPost({ device_id: deviceId(), action: 'usdt_status' }),
  bkashQuote: plan => payPost({ device_id: deviceId(), action: 'bkash_quote', plan }),
  bkashClaim: (plan, trxid, sender) => payPost({ device_id: deviceId(),
    action: 'bkash_claim', plan, trxid, sender_number: sender }),
  bkashStatus: () => payPost({ device_id: deviceId(), action: 'bkash_status' })
};
