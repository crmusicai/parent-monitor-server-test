/* DEMO MODE (?demo=1) — a fake transport with the SAME shapes as the
   real protocol (Api.kt / HubService.kt / OnlineLicense.kt), so the
   design can be reviewed end-to-end without a live test account.
   Never active by default; nothing here talks to any server. */
'use strict';

const Demo = (() => {
  const now = Date.now();
  const child = {
    id: 'demo-child-1', name: '', model: 'INFINIX Infinix X6880',
    online: true, lastSeen: now - 60 * 1000, battery: 84,
    permissions: null,
    lastLocation: { lat: 23.8103, lng: 90.4125, ts: now - 4 * 60 * 1000, accuracy: 18 }
  };
  const contacts = [
    { name: 'Abdul Karim', number: '+8801712-345678' },
    { name: 'Fatima Begum', number: '+8801812-998877' },
    { name: 'Rahim Uddin', number: '+8801911-223344' },
    { name: 'School Office', number: '+8802-9612345' },
    { name: 'Nusrat Jahan', number: '+8801611-556677' },
    { name: 'Driver Babul', number: '+8801715-778899' },
    { name: 'Grandma', number: '+8801833-445566' },
    { name: 'Tuition Teacher', number: '+8801944-112233' }
  ];
  const calls = [
    { name: 'Fatima Begum', number: '+8801812-998877', type: 'incoming', date: now - 32 * 60000, durationSec: 214 },
    { name: 'Abdul Karim', number: '+8801712-345678', type: 'outgoing', date: now - 95 * 60000, durationSec: 65 },
    { name: '', number: '+8801999-000111', type: 'missed', date: now - 180 * 60000, durationSec: 0 },
    { name: 'School Office', number: '+8802-9612345', type: 'incoming', date: now - 26 * 3600000, durationSec: 402 },
    { name: 'Nusrat Jahan', number: '+8801611-556677', type: 'outgoing', date: now - 30 * 3600000, durationSec: 0 },
    { name: 'Grandma', number: '+8801833-445566', type: 'incoming', date: now - 50 * 3600000, durationSec: 731 }
  ];
  const sms = [
    { address: '+8801812-998877', body: 'I reached home safely, do not worry.', date: now - 28 * 60000, type: 'received' },
    { address: '+8801812-998877', body: 'Good. Lunch is on the table.', date: now - 25 * 60000, type: 'sent' },
    { address: 'GP', body: 'Your internet pack expires tomorrow. Dial *121# to renew.', date: now - 5 * 3600000, type: 'received' },
    { address: '+8802-9612345', body: 'Reminder: parents meeting on Thursday at 10 AM.', date: now - 28 * 3600000, type: 'received' },
    { address: '+8801712-345678', body: 'Practice match moved to Friday afternoon.', date: now - 52 * 3600000, type: 'received' }
  ];
  let chat = [
    { id: 'm1', fromRole: 'child', kind: 'text', body: 'Assalamu alaikum, I am leaving school now.', mediaId: null, ts: now - 62 * 60000, replyTo: null, replySnippet: null, read: true, clientId: '' },
    { id: 'm2', fromRole: 'parent', kind: 'text', body: 'Wa alaikum assalam. Come straight home.', mediaId: null, ts: now - 60 * 60000, replyTo: null, replySnippet: null, read: true, clientId: '' },
    { id: 'm3', fromRole: 'child', kind: 'photo', body: 'IMG_2041.jpg', mediaId: 'demo-media-1', ts: now - 58 * 60000, replyTo: null, replySnippet: null, read: true, clientId: '' },
    { id: 'm4', fromRole: 'parent', kind: 'text', body: 'Nice. Did you eat your tiffin?', mediaId: null, ts: now - 57 * 60000, replyTo: 'm1', replySnippet: 'Assalamu alaikum, I am leaving school now.', read: true, clientId: '' },
    { id: 'm5', fromRole: 'child', kind: 'text', body: 'Yes, finished everything.', mediaId: null, ts: now - 12 * 60000, replyTo: null, replySnippet: null, read: false, clientId: '' }
  ];
  const events = [
    { ts: now - 12 * 60000, type: 'online', detail: 'Phone came online' },
    { ts: now - 3 * 3600000, type: 'battery', detail: 'Battery low (15%)' },
    { ts: now - 26 * 3600000, type: 'app', detail: 'Family Call updated to v3.0.1' }
  ];
  let invite = null;
  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  /* generate a small JPEG (data URL) with canvas — gallery thumbs/photos */
  function makeImage(w, h, label, hue) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, `hsl(${hue},55%,42%)`); grad.addColorStop(1, `hsl(${(hue + 60) % 360},60%,26%)`);
    g.fillStyle = grad; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.beginPath(); g.arc(w * 0.72, h * 0.3, w * 0.1, 0, 7); g.fill();
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, h * 0.78, w, h * 0.22);
    g.fillStyle = '#fff'; g.font = `bold ${Math.round(h * 0.075)}px sans-serif`;
    g.fillText(label, w * 0.05, h * 0.93);
    return c.toDataURL('image/jpeg', 0.82);
  }
  const gallery = Array.from({ length: 9 }, (_, i) => ({
    id: 'demo-photo-' + (i + 1),
    thumb: makeImage(220, 220, 'Photo ' + (i + 1), 150 + i * 24).split(',')[1],
    date: now - i * 86400000 - 3600000
  }));

  return {
    async register(name, phone, password) {
      await delay(350);
      if (password.length < 6) throw new ApiError(400, 'Password (at least 6 characters)');
      return { token: 'demo-token', name };
    },
    async login(phone, password) {
      await delay(350);
      if (password.length < 6) throw new ApiError(401, 'Wrong mobile number or password');
      return { token: 'demo-token', name: 'Maruf Rahman' };
    },
    async listChildren() { await delay(250); return [JSON.parse(JSON.stringify(child))]; },
    async addChildByNumber(number) {
      await delay(400);
      if (!number || number.replace(/\D/g, '').length < 6)
        throw new ApiError(404, 'This number is not registered yet');
      return { ok: true };
    },
    async deleteChild(id) { await delay(200); return { ok: true }; },
    async listEvents(id) { await delay(200); return events.slice(); },
    async getInvite() { await delay(150); return invite; },
    async createInvite() {
      await delay(300);
      const token = Array.from({ length: 32 }, () =>
        '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
      invite = { token, code: '', url: FC.serverBase + '/join/' + token,
        expiresAt: Date.now() + 7 * 86400000 };
      return invite;
    },
    async revokeInvite() { await delay(200); invite = null; return { ok: true }; },
    async chatHistory(childId) { await delay(200); return chat.slice(); },
    async markChatRead(childId) { chat.forEach(m => { if (m.fromRole === 'child') m.read = true; }); return { ok: true }; },
    async downloadMedia(mediaId) {
      const url = makeImage(720, 540, 'Shared photo', 205);
      const res = await fetch(url);
      return res.blob();
    },
    licenseCheck(licenseKey) {
      // The real panel remembers activation server-side; so does the demo.
      if (licenseKey) Demo._activated = true;
      /* Live Screen trial budget (2026-12-04): Demo._screenUsedSec
         starts at 73 of 300, so the hub Screen orb shows a 3:47
         countdown; Demo.setScreenUsed(300) renders the locked state. */
      const scr = { screenFreeTotalSec: 300,
        screenUsedSec: Demo._screenUsedSec ?? 73,
        screenLocked: !Demo._activated && (Demo._screenUsedSec ?? 73) >= 300 };
      if (Demo._activated) {
        return { known: true, word: 'active', activated: true, plan: 'M1',
          remainingSec: 30 * 86400, expiresUtc: Date.now() + 30 * 86400000,
          notice: null, update: null, updateAvailable: false, ...scr };
      }
      return { known: true, word: 'trial', activated: false, plan: '',
        remainingSec: 15 * 3600 + 46 * 60, expiresUtc: Date.now() + (15 * 3600 + 46 * 60) * 1000,
        notice: { id: 7, title: 'Welcome to Family Call Premium',
          body: 'Your free trial has started. Location, Live Listen and Camera are free during the trial.\nWatch the setup guide: https://youtu.be/sBrUTWMoSGE' },
        update: { latestCode: 45, apkUrl: 'https://example.com/FamilyCall.apk', note: 'Bug fixes and a faster connection.' },
        updateAvailable: true, ...scr };
    },
    /* QA/design hook: set the demo's used Screen seconds (300 = locked). */
    setScreenUsed(sec) { Demo._screenUsedSec = sec; },
    /* Payment actions (fc-license api.php shapes — PAYMENTS-APP-SPEC /
       BKASH-APP-SPEC). A demo USDT claim goes checking → approved
       after two usdt_status polls, so the whole claim flow can be
       reviewed end-to-end; a submitted bKash claim stays "pending"
       (approval is the admin's tap in real life). */
    payAction(body) {
      const prices = { M1: 10, M3: 24, M6: 43, Y1: 69 };
      const labels = { M1: '1 Month', M3: '3 Months', M6: '6 Months', Y1: '1 Year' };
      const nowS = Math.floor(Date.now() / 1000);
      switch (body.action) {
        case 'usdt_claim': {
          const txid = String(body.txid || '').trim();
          if (!/^(0x)?[0-9a-fA-F]{64}$/.test(txid))
            return { ok: false, error: 'INVALID_TXID' };
          if (!prices[body.plan]) return { ok: false, error: 'INVALID_PLAN' };
          if (Demo._usdtClaim && Demo._usdtClaim.txid === txid)
            return { ok: false, error: 'DUPLICATE_TXID' };
          if (Demo._usdtClaim &&
              (Demo._usdtClaim.status === 'checking' ||
               Demo._usdtClaim.status === 'admin_review'))
            return { ok: false, error: 'CLAIM_ALREADY_OPEN' };
          Demo._usdtClaim = { plan: body.plan, txid, status: 'checking',
            reason: '', created_utc: nowS, _polls: 0 };
          return { ok: true, status: 'checking', license_active: false };
        }
        case 'usdt_status': {
          const c = Demo._usdtClaim || null;
          if (c && c.status === 'checking') {
            c._polls = (c._polls || 0) + 1;
            if (c._polls >= 2) c.status = 'approved';
          }
          return { ok: true, device_id: body.device_id,
            claim: c ? { plan: c.plan, txid: c.txid, status: c.status,
              reason: c.reason, created_utc: c.created_utc } : null,
            license_active: !!(c && c.status === 'approved'),
            server_time_utc: nowS };
        }
        case 'bkash_quote': {
          const price = prices[body.plan];
          if (!price) return { ok: false, error: 'INVALID_PLAN' };
          /* Owner-fixed rate 2026-12-03: ৳127/$1, exact product. */
          const taka = price * 127;
          return { ok: true, bkash_number: '01713439594',
            device_id: body.device_id, plan_code: body.plan,
            plan_label: labels[body.plan], price_usd: String(price),
            rate_bdt: '127', taka_amount: taka,
            created_utc: nowS, expires_utc: nowS + 3600,
            server_time_utc: nowS };
        }
        case 'bkash_claim': {
          const trxid = String(body.trxid || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
          if (trxid.length < 8 || trxid.length > 12)
            return { ok: false, error: 'INVALID_TRXID' };
          if (!/^01[3-9]\d{8}$/.test(String(body.sender_number || '').replace(/^\+880/, '0')))
            return { ok: false, error: 'INVALID_SENDER_NUMBER' };
          if (Demo._bkClaim && Demo._bkClaim.status === 'pending')
            return { ok: false, error: 'CLAIM_ALREADY_OPEN' };
          const price = prices[body.plan] || 24;
          Demo._bkClaim = { id: 7, plan_code: body.plan,
            taka_amount: price * 127,
            rate_bdt: '127', trxid, sender_number: body.sender_number,
            status: 'pending', created_utc: nowS, decided_utc: 0 };
          return { ok: true, claim_id: 7, device_id: body.device_id,
            plan_code: body.plan, taka_amount: Demo._bkClaim.taka_amount,
            rate_bdt: '127', trxid, sender_number: body.sender_number,
            status: 'pending', created_utc: nowS, server_time_utc: nowS };
        }
        case 'bkash_status':
          return { ok: true, device_id: body.device_id,
            claim: Demo._bkClaim || null, license_active: false,
            license_expires_utc: 0, server_time_utc: nowS };
        default:
          return { ok: false, error: 'unknown_action' };
      }
    },
    hubStart(hub) { hub.connected = true; setTimeout(() => hub.emit('_open', {}), 60); },
    hubStop(hub) { hub.connected = false; },
    hubSend(hub, obj) {
      if (obj.type === 'chat_send') {
        const msg = { id: 'm' + Date.now(), fromRole: 'parent', kind: obj.kind,
          body: obj.body, mediaId: obj.mediaId || null, ts: Date.now(),
          replyTo: obj.replyTo || null, replySnippet: null, read: false,
          clientId: obj.clientId || '' };
        chat.push(msg);
        setTimeout(() => hub.emit('chat_msg', msg), 120);
        setTimeout(() => {
          const reply = { id: 'm' + (Date.now() + 1), fromRole: 'child', kind: 'text',
            body: 'Okay, understood.', mediaId: null, ts: Date.now(),
            replyTo: null, replySnippet: null, read: false, clientId: '' };
          chat.push(reply);
          hub.emit('chat_msg', reply);
        }, 1600);
        return true;
      }
      if (obj.type === 'typing') return true;
      if (obj.type === 'data_request') {
        const { reqId, section } = obj;
        setTimeout(() => hub.emit('data_pending', { type: 'data_pending', reqId }), 150);
        setTimeout(() => {
          if (section === 'photo') {
            const full = makeImage(900, 900, 'Full photo', 190);
            const b64 = full.split(',')[1];
            const third = Math.ceil(b64.length / 3);
            for (let i = 0; i < 3; i++) {
              hub.emit('data_response', { type: 'data_response', reqId,
                chunk: i, totalChunks: 3,
                data: b64.slice(i * third, (i + 1) * third),
                name: 'IMG_2026.jpg', mime: 'image/jpeg' });
            }
          } else {
            const items = section === 'contacts' ? contacts :
              section === 'calls' ? calls : section === 'sms' ? sms : gallery;
            hub.emit('data_response', { type: 'data_response', reqId,
              items: JSON.parse(JSON.stringify(items)), hasMore: false });
          }
        }, 800);
        return true;
      }
      return true;
    }
  };
})();
