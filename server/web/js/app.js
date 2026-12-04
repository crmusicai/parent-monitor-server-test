/* Family Call — Web Parent (Phase 1): router + pages.
   Page-for-page mirror of the Android parent app's screens and labels,
   in the same design family, polished for the web shell. */
'use strict';

/* ---------- inline SVG icons (drawn, no emoji dependency) ---------- */
const I = {
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="9" y="2.5" width="6" height="11" rx="3" fill="#fff" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="#fff"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.8 21 7.6v8.8l-5.5-3.2z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3.5C6.8 3.5 2.7 7.2 2.7 11.8c0 2.7 1.4 5 3.6 6.5-.1 1.2-.6 2.6-1.5 3.7 2-.2 3.9-1 5.2-1.9.6.1 1.3.2 2 .2 5.2 0 9.3-3.7 9.3-8.3S17.2 3.5 12 3.5z"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7zm0 9.7a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4z"/></svg>',
  listen: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.5" width="4" height="7" rx="2" fill="#fff" stroke="none"/><rect x="17" y="13.5" width="4" height="7" rx="2" fill="#fff" stroke="none"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M9.2 4.5 10.6 3h2.8l1.4 1.5H19a2.5 2.5 0 0 1 2.5 2.5v10A2.5 2.5 0 0 1 19 19.5H5A2.5 2.5 0 0 1 2.5 17V7A2.5 2.5 0 0 1 5 4.5h4.2zM12 16.8a4.3 4.3 0 1 0 0-8.6 4.3 4.3 0 0 0 0 8.6z"/></svg>',
  screen: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><rect x="3" y="4.5" width="18" height="12.5" rx="2.5"/><path d="M9.5 21h5M12 17v4" /><path d="M10.2 8.4v4.2l3.6-2.1z" fill="#fff" stroke="none"/></svg>',
  media: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M4 4.5h16A1.5 1.5 0 0 1 21.5 6v12a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V6A1.5 1.5 0 0 1 4 4.5zm3.2 3.3a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM5 17.5l4.5-4.5 3 3 3.5-3.5 3 3v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/></svg>',
  data: '<svg viewBox="0 0 24 24" fill="#fff"><rect x="4" y="11" width="4.4" height="8" rx="1.2"/><rect x="9.8" y="6.5" width="4.4" height="12.5" rx="1.2"/><rect x="15.6" y="9" width="4.4" height="10" rx="1.2"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 3a5.5 5.5 0 0 0-5.5 5.5c0 4.5-1.6 5.7-2.4 6.5-.3.3 0 1 .5 1h14.8c.5 0 .8-.7.5-1-.8-.8-2.4-2-2.4-6.5A5.5 5.5 0 0 0 12 3zm-2.3 14.5a2.4 2.4 0 0 0 4.6 0z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="#C9A227"><path d="M12 2.8a4.6 4.6 0 0 0-4.6 4.6v2.9H6.2A1.7 1.7 0 0 0 4.5 12v7.3A1.7 1.7 0 0 0 6.2 21h11.6a1.7 1.7 0 0 0 1.7-1.7V12a1.7 1.7 0 0 0-1.7-1.7h-1.2V7.4A4.6 4.6 0 0 0 12 2.8zm-2.7 7.5V7.4a2.7 2.7 0 1 1 5.4 0v2.9H9.3zM12 14a1.9 1.9 0 0 1 1 3.3V19a1 1 0 1 1-2 0v-1.7a1.9 1.9 0 0 1 1-3.3z"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v11M7 10.5l5 5 5-5M4.5 20h15"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M3.4 20.4 21.8 12 3.4 3.6l-.01 6.53L14 12 3.39 13.87z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M6.6 3.2c.4-.4 1-.4 1.4 0l2 2c.4.4.4 1 0 1.4L8.9 7.7c1 2 2.4 3.4 4.4 4.4l1.1-1.1c.4-.4 1-.4 1.4 0l2 2c.4.4.4 1 0 1.4l-1.2 1.2c-.5.5-1.2.7-1.9.5C9.9 15.2 5.8 11.1 4.9 5.3c-.1-.7.1-1.4.5-1.9z" transform="scale(1.15) translate(-1.5 -1)"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M10 14a5 5 0 0 0 7.1 0l2.4-2.4a5 5 0 0 0-7.1-7.1L11 5.9M14 10a5 5 0 0 0-7.1 0L4.5 12.4a5 5 0 0 0 7.1 7.1L13 18.1"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="#fff"><circle cx="9" cy="8.5" r="3.6"/><path d="M2.8 19.5c.7-3.2 3.2-5 6.2-5s5.5 1.8 6.2 5zM16.4 5.4a3.6 3.6 0 0 1 0 6.9M17.9 14.9c1.8.6 3 1.9 3.4 4.1"/></svg>',
  megaphone: '<svg viewBox="0 0 24 24" fill="#231A02"><path d="M3.5 10v4.5a1.5 1.5 0 0 0 1.5 1.5h1.5l1 4.5h2.6L9.2 16h1.3L20 19V5L6.8 8.7H5A1.5 1.5 0 0 0 3.5 10z"/></svg>',
  update: '<svg viewBox="0 0 24 24" fill="none" stroke="#231A02" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 3.8v4h-4"/></svg>'
};
function batteryRing(pct) {
  if (pct == null || pct < 0) pct = 0;
  const r = 21, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<svg class="ring" width="52" height="52" viewBox="0 0 52 52">
    <circle cx="26" cy="26" r="${r}" fill="none" stroke="#253047" stroke-width="4.5"/>
    <circle cx="26" cy="26" r="${r}" fill="none" stroke="#10B981" stroke-width="4.5" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 26 26)"/>
    <text x="26" y="30.5" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="700">${pct}%</text></svg>`;
}

/* ---------- router ---------- */
const routes = {};
function route(path, fn) { routes[path] = fn; }
function go(path) {
  if (location.hash === '#' + path) render();
  else location.hash = path;
}
function parseHash() {
  const h = location.hash.replace(/^#/, '') || '/hub';
  const [path, qs] = h.split('?');
  return { path, params: new URLSearchParams(qs || '') };
}
async function render() {
  const { path, params } = parseHash();
  const fn = routes[path] || routes['/hub'];
  window.scrollTo(0, 0);
  try { await fn(params); } catch (e) {
    $app().innerHTML = `<div class="page"><div class="empty">Something went wrong.<br>${esc(e.message || '')}</div></div>`;
  }
}
window.addEventListener('hashchange', render);

function requireAuth() {
  if (store.token) return true;
  go('/auth');
  return false;
}
function bandHtml(title, sub) {
  return `<div class="band"><h1>${esc(title)}</h1><div class="sub">${esc(sub)}</div></div>`;
}
function backRow(label, target) {
  return `<div class="back-row" data-go="${target}">‹ ${esc(label)}</div>`;
}
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { go(g.dataset.go); return; }
  const s = e.target.closest('[data-shell]');
  if (s) {
    shellHandoff(s.dataset.shell, {
      childId: s.dataset.child || '', media: s.dataset.media || '',
      action: s.dataset.shell
    });
  }
});

/* ================= AUTH (AuthActivity.kt) ================= */
route('/auth', async () => {
  if (store.token) { go('/hub'); return; }
  let registering = false;
  const app = $app();
  app.innerHTML = `
  <div class="page auth-wrap">
    ${bandHtml('Family Call', "For your children's safety")}
    <form class="card auth-card" id="auth-form" autocomplete="off">
      <div class="error" id="auth-err" hidden></div>
      <input class="input" id="f-name" placeholder="Your name" hidden>
      <input class="input" id="f-phone" placeholder="Mobile number" inputmode="tel" required>
      <input class="input" id="f-pass" type="password" placeholder="Password (at least 6 characters)" required>
      <button class="btn btn-primary" id="f-main" type="submit">Log In</button>
      <button class="btn btn-surface auth-switch" id="f-switch" type="button">No account? Create a new account</button>
    </form>
  </div>`;
  const nameIn = app.querySelector('#f-name'), err = app.querySelector('#auth-err'),
    mainBtn = app.querySelector('#f-main'), switchBtn = app.querySelector('#f-switch');
  switchBtn.onclick = () => {
    registering = !registering;
    nameIn.hidden = !registering;
    mainBtn.textContent = registering ? 'Create Account' : 'Log In';
    switchBtn.textContent = registering ? 'Already have an account? Log in' : 'No account? Create a new account';
    err.hidden = true;
  };
  app.querySelector('#auth-form').onsubmit = async e => {
    e.preventDefault();
    const phone = app.querySelector('#f-phone').value.trim();
    const pass = app.querySelector('#f-pass').value;
    const name = nameIn.value.trim();
    if (!phone || !pass || (registering && !name)) { toast('Fill in all fields'); return; }
    mainBtn.disabled = true;
    mainBtn.innerHTML = '<span class="spinner"></span>';
    err.hidden = true;
    try {
      const res = registering ? await Api.register(name, phone, pass) : await Api.login(phone, pass);
      if (!res.token) throw new ApiError(0, 'No token received from the server');
      store.token = res.token;
      store.parentPhone = phone;
      store.parentName = registering ? name : (res.name || store.parentName);
      Hub.start();
      License.check().catch(() => {});
      go('/hub');
    } catch (ex) {
      mainBtn.disabled = false;
      mainBtn.textContent = registering ? 'Create Account' : 'Log In';
      err.textContent = ex.code === 401 ? 'Wrong mobile number or password'
        : ex.code === 409 ? 'An account with this number already exists — please log in'
        : (ex.message || 'Failed');
      err.hidden = false;
    }
  };
});

/* ================= HUB (ChildListActivity.kt) ================= */
let hubChildren = [];
route('/hub', async () => {
  if (!requireAuth()) return;
  const app = $app();
  const initial = (store.parentName || 'P').trim().charAt(0).toUpperCase() || 'P';
  app.innerHTML = `
  <div class="page">
    <div class="topbar">
      <div class="avatar" id="hub-avatar" title="Settings">${esc(initial)}</div>
      <h1>Family Call Parent</h1>
      <button class="plus-btn" id="hub-plus" aria-label="Add family device">+</button>
    </div>
    <div id="hub-strip"></div>
    <div id="hub-popups"></div>
    <div id="hub-list"><div class="status-line"><span class="spinner"></span> Loading…</div></div>
    <div class="footer-line" id="hub-footer" hidden></div>
  </div>`;
  app.querySelector('#hub-avatar').onclick = () => go('/settings');
  app.querySelector('#hub-plus').onclick = () => addDeviceMenu();
  app.querySelector('#hub-footer').onclick = () => go('/license');

  const [lic] = await Promise.all([
    License.check().catch(() => License.cached()),
    loadHubChildren(app)
  ]);
  renderHubStrip(app, lic);
  renderPopupCards(app, lic);
  renderHubList(app, lic);
  // live countdown, like the app's 30 s ticker
  clearInterval(window._hubTicker);
  window._hubTicker = setInterval(() => {
    if (parseHash().path !== '/hub') { clearInterval(window._hubTicker); return; }
    renderHubStrip(app, License.cached());
  }, 20000);
});

async function loadHubChildren(app) {
  try {
    hubChildren = await Api.listChildren();
  } catch (e) {
    const box = app.querySelector('#hub-list');
    if (box) box.innerHTML = `<div class="status-line">${esc(e.message || 'Could not load.')}</div>
      <button class="btn btn-primary" onclick="render()">Try again</button>`;
    hubChildren = [];
  }
}

function renderHubStrip(app, lic) {
  const strip = app.querySelector('#hub-strip');
  const footer = app.querySelector('#hub-footer');
  if (!strip) return;
  if (lic.activated) {
    strip.innerHTML = '';
    const days = Math.max(0, Math.round(lic.remainingSec / 86400));
    footer.hidden = false;
    footer.textContent = `License: ${planLabel(lic.plan)} · ${days} day${days === 1 ? '' : 's'} left`;
    return;
  }
  footer.hidden = true;
  if (lic.word === 'trial') {
    strip.innerHTML = `<div class="strip"><div class="grow">
      <div class="t">Free Trial</div><div class="s" id="strip-left">${timeLeftText(lic.remainingSec)}</div></div>
      <button class="band-btn" id="strip-act">ACTIVATE</button></div>`;
  } else if (lic.word === 'banned') {
    strip.innerHTML = `<div class="strip"><div class="grow">
      <div class="t">Device Blocked</div><div class="s">Please contact us on WhatsApp.</div></div>
      <button class="band-btn" id="strip-act">ACTIVATE</button></div>`;
  } else {
    strip.innerHTML = `<div class="strip"><div class="grow">
      <div class="t">Trial Ended</div><div class="s">Activate a license to keep using Family Call.</div></div>
      <button class="band-btn" id="strip-act">ACTIVATE</button></div>`;
  }
  strip.querySelector('#strip-act').onclick = () => go('/license');
}

function planLabel(code) {
  return { M1: '1 Month', M3: '3 Months', M6: '6 Months', Y1: '1 Year' }[code] || code || '';
}

/* Notice / update popup cards (owner design 2026-12-02, ChildListActivity). */
function extractLink(body) {
  const m = String(body || '').match(/https?:\/\/\S+/);
  if (!m) return { text: body || '', url: '' };
  const url = m[0].replace(/[),.!?]+$/, '');
  const text = (body.replace(m[0], '').replace(/\n{3,}/g, '\n\n')).trim();
  return { text, url };
}
function renderPopupCards(app, lic) {
  const box = app.querySelector('#hub-popups');
  if (!box) return;
  box.innerHTML = '';
  const notice = lic.notice;
  if (notice && notice.id > License.noticeSeenId()) {
    const { text, url } = extractLink(notice.body);
    const isYt = /youtu\.?be/.test(url);
    const card = el(`<div class="popup">
      <button class="x" aria-label="Dismiss">✕</button>
      <div class="head"><div class="ico">${I.megaphone}</div>
        <div><div class="ttl">${esc(notice.title || 'Notice')}</div>
        <div class="sub2">MESSAGE FROM FAMILY CALL</div></div></div>
      ${text ? `<div class="body">${esc(text)}</div>` : ''}
      ${url ? `<button class="btn btn-3d link-btn">▶ ${isYt ? 'WATCH VIDEO' : 'OPEN LINK'}</button>` : ''}
      <button class="btn btn-surface ok-btn">OK</button></div>`);
    const close = () => { License.markNoticeSeen(notice.id); card.remove(); };
    card.querySelector('.x').onclick = close;
    card.querySelector('.ok-btn').onclick = close;
    const lb = card.querySelector('.link-btn');
    if (lb) lb.onclick = () => { window.open(url, '_blank'); close(); };
    box.appendChild(card);
  }
  const upd = lic.update;
  if (lic.updateAvailable && upd && upd.latestCode > FC.versionCode &&
      upd.latestCode !== License.dismissedUpdateCode()) {
    const card = el(`<div class="popup">
      <button class="x" aria-label="Dismiss">✕</button>
      <div class="head"><div class="ico">${I.update}</div>
        <div><div class="ttl">Update available</div>
        <div class="sub2">NEW VERSION OF FAMILY CALL</div></div></div>
      ${upd.note ? `<div class="body">${esc(upd.note)}</div>` : ''}
      <button class="btn btn-3d upd-btn">UPDATE NOW</button></div>`);
    card.querySelector('.x').onclick = () => { License.dismissUpdate(upd.latestCode); card.remove(); };
    card.querySelector('.upd-btn').onclick = () => {
      if (upd.apkUrl) shellHandoff('update', { url: upd.apkUrl });
      card.remove();
    };
    box.appendChild(card);
  }
}

function renderHubList(app, lic) {
  const box = app.querySelector('#hub-list');
  if (!box) return;
  const paidLocked = !License.paidOpen(lic);
  const trialOpen = License.trialOpen(lic);
  /* Live Screen trial budget (2026-12-04): 🔒 badge when the free
     5 minutes are used up; while on trial, the remaining time rides
     under the orb as a small mm:ss label. */
  const screenLocked = License.screenLocked(lic);
  const screenSub = (!lic.activated && lic.word === 'trial' && !screenLocked)
    ? fmtMSS(License.screenRemainingSec(lic)) + ' free' : '';
  if (!hubChildren.length) {
    box.innerHTML = `<div class="empty">No family devices yet.<br>Tap <b>+</b> to add one by phone number or invite link.</div>`;
    return;
  }
  box.innerHTML = '';
  for (const kid of hubChildren) {
    const name = Api.displayName(kid);
    const initial = name.trim().charAt(0).toUpperCase() || '?';
    const card = el(`<div>
      <div class="card hero">
        <div class="hero-top">
          <div class="hero-av">${esc(initial)}</div>
          <div style="min-width:0">
            <div class="hero-name">${esc(name)}</div>
            <span class="pill ${kid.online ? 'on' : 'off'}">${kid.online ? 'Online' :
              (kid.lastSeen ? 'Seen ' + fmtClock(kid.lastSeen) : 'Offline')}</span>
          </div>
          ${batteryRing(kid.battery)}
        </div>
        <div class="pillbar">
          <button class="pill-action" data-shell="call" data-media="audio" data-child="${esc(kid.id)}">${I.mic}<span>Audio</span></button>
          <button class="pill-action" data-shell="call" data-media="video" data-child="${esc(kid.id)}">${I.video}<span>Video</span></button>
          <button class="pill-action" data-chat="${esc(kid.id)}">${I.chat}<span>Chat</span></button>
        </div>
      </div>
      <div class="orbs">
        ${orbHtml('screen', 'Screen', '#A5B4FC', '#4F46E5', screenLocked, 'screen', kid, trialOpen, screenSub)}
        ${orbHtml('pin', 'Location', '#93C5FD', '#38BDF8', false, 'location', kid, trialOpen)}
        ${orbHtml('listen', 'Live Listen', '#6EE7B7', '#10B981', false, 'listen', kid, trialOpen)}
        ${orbHtml('camera', 'Camera', '#D8B4FE', '#9333EA', false, 'camera', kid, trialOpen)}
        ${orbHtml('media', 'Media', '#FDE68A', '#F59E0B', paidLocked, 'media', kid, true)}
        ${orbHtml('data', 'Device Data', '#99F6E4', '#14B8A6', paidLocked, 'data', kid, true)}
      </div>
    </div>`);
    card.querySelector('[data-chat]').onclick = () => go('/chat?child=' + encodeURIComponent(kid.id));
    card.querySelectorAll('[data-orb]').forEach(o => {
      o.onclick = () => onOrbTap(o.dataset.orb, kid, lic);
    });
    box.appendChild(card);
  }
}

function orbHtml(icon, label, c1, c2, locked, key, kid, _open, sub) {
  return `<div class="orb" data-orb="${key}">
    <div class="ball" style="background:linear-gradient(160deg,${c1},${c2})">${I[icon]}
      ${locked ? `<span class="lock">${I.lock}</span>` : ''}</div>
    <div class="lbl">${label}</div>${sub ? `<div class="orb-sub">${sub}</div>` : ''}</div>`;
}

/* mm:ss for the Screen orb's remaining-free-time label. */
function fmtMSS(totalSec) {
  const s = Math.max(0, Math.floor(totalSec || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function onOrbTap(key, kid, lic) {
  const id = encodeURIComponent(kid.id);
  const paidLocked = !License.paidOpen(lic);
  const trialOpen = License.trialOpen(lic);
  if ((key === 'media' || key === 'data') && paidLocked) {
    toast('This feature is locked. Activate a license to use it.');
    go('/license');
    return;
  }
  if (key === 'screen' && License.screenLocked(lic)) {
    toast('Free screen time finished. Activate a license to keep watching.');
    go('/license');
    return;
  }
  if (['listen', 'camera', 'screen', 'location'].includes(key) && !trialOpen) {
    toast('Your free trial has ended. Activate a license to continue.');
    go('/license');
    return;
  }
  switch (key) {
    case 'location': go('/location?child=' + id); break;
    case 'media': go('/data?child=' + id + '&section=gallery'); break;
    case 'data': go('/data?child=' + id + '&section=contacts'); break;
    case 'listen': shellHandoff('listen', { childId: kid.id }); break;
    case 'camera': shellHandoff('camera', { childId: kid.id }); break;
    case 'screen': shellHandoff('screen', { childId: kid.id }); break;
  }
}

function confirmRemove(kid) {
  openModal(`
    <h3>Remove ${esc(Api.displayName(kid))}?</h3>
    <div class="m-sub">They will no longer be linked to your account. Their account and data stay on their phone.</div>
    <div class="row2">
      <button class="btn btn-surface" data-close>Cancel</button>
      <button class="btn btn-danger" id="rm-yes">Remove</button>
    </div>`);
  document.querySelector('#rm-yes').onclick = async () => {
    try { await Api.deleteChild(kid.id); closeModal(); toast('Removed'); render(); }
    catch (e) { toast(e.message || 'Could not remove'); }
  };
}

/* ---- + menu: Add by Phone Number / Create Invite Link ---- */
function addDeviceMenu() {
  openModal(`
    <h3>Add Family Device</h3>
    <button class="menu-item" id="m-number">${I.phone} Add by Phone Number</button>
    <button class="menu-item" id="m-invite">${I.link} Create Invite Link</button>
    <button class="btn btn-surface" data-close>Cancel</button>`);
  document.querySelector('#m-number').onclick = () => addByNumberDialog();
  document.querySelector('#m-invite').onclick = () => inviteDialog();
}
function addByNumberDialog() {
  openModal(`
    <h3>Add by Phone Number</h3>
    <div class="m-sub">Enter the number registered in the Family Call app on their phone. It links instantly with full parent control.</div>
    <input class="input" id="add-num" placeholder="Mobile number" inputmode="tel">
    <div class="error" id="add-err" hidden></div>
    <div class="row2">
      <button class="btn btn-surface" data-close>Cancel</button>
      <button class="btn btn-primary" id="add-go">Add</button>
    </div>`);
  document.querySelector('#add-go').onclick = async () => {
    const num = document.querySelector('#add-num').value.trim();
    const err = document.querySelector('#add-err');
    if (!num) { toast('Enter the mobile number'); return; }
    try {
      await Api.addChildByNumber(num);
      closeModal(); toast('Device added'); render();
    } catch (e) {
      err.textContent = e.code === 404 ? 'This number is not registered yet — install Family Call on their phone first.'
        : e.code === 409 ? 'This device already belongs to another parent account.'
        : (e.message || 'Could not add');
      err.hidden = false;
    }
  };
}
async function inviteDialog() {
  openModal(`
    <h3>Invite Link</h3>
    <div class="m-sub" id="inv-status">Loading…</div>
    <div class="url-box" id="inv-url" hidden></div>
    <div class="m-sub" id="inv-exp"></div>
    <button class="btn btn-primary" id="inv-create">Create New</button>
    <div class="row2" style="margin-top:10px">
      <button class="btn btn-surface" id="inv-copy">Copy</button>
      <button class="btn btn-surface" id="inv-share">Share</button>
    </div>
    <div class="row2" style="margin-top:10px">
      <button class="btn btn-danger" id="inv-revoke">Revoke</button>
      <button class="btn btn-surface" data-close>Close</button>
    </div>`);
  let current = null;
  const status = document.querySelector('#inv-status'),
    urlBox = document.querySelector('#inv-url'), exp = document.querySelector('#inv-exp');
  const paint = inv => {
    current = inv;
    if (!inv) {
      status.textContent = 'No active invite link. Create one and send it to your child — they install the app from the link and connect automatically.';
      urlBox.hidden = true; exp.textContent = '';
    } else {
      status.textContent = 'Active invite link (works once):';
      urlBox.hidden = false; urlBox.textContent = inv.url;
      exp.textContent = (inv.code ? 'Code: ' + inv.code + '  •  ' : '') +
        (inv.expiresAt ? 'Expires: ' + fmtDateTime(inv.expiresAt) : '');
    }
  };
  try { paint(await Api.getInvite()); }
  catch (e) { status.textContent = 'Could not load the invite — check your internet.'; }
  document.querySelector('#inv-create').onclick = async ev => {
    ev.target.disabled = true;
    try { paint(await Api.createInvite()); toast('New invite link created'); }
    catch (e) { toast('Could not create the invite'); }
    ev.target.disabled = false;
  };
  document.querySelector('#inv-copy').onclick = () => {
    if (!current) { toast('Create an invite first'); return; }
    copyWithToast(current.url, 'Invite link copied', urlBox);
  };
  document.querySelector('#inv-share').onclick = async () => {
    if (!current) { toast('Create an invite first'); return; }
    const text = 'Install Family Call from this link and it will connect automatically:\n' + current.url;
    if (navigator.share) {
      try { await navigator.share({ title: 'Family Call invite', text }); } catch (e) {}
    } else {
      copyWithToast(text, 'Invite link copied', urlBox, 'Sharing is not available here');
    }
  };
  document.querySelector('#inv-revoke').onclick = async () => {
    if (!current) { toast('No active invite'); return; }
    try { await Api.revokeInvite(); paint(null); toast('Invite revoked'); }
    catch (e) { toast('Could not revoke'); }
  };
}

/* ---------- modal plumbing ---------- */
function openModal(html) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-back"><div class="modal">${html}</div></div>`;
  root.querySelector('.modal-back').addEventListener('click', e => {
    if (e.target.classList.contains('modal-back')) closeModal();
  });
  root.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal);
}
function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

/* ================= DEVICE DATA (DataActivity.kt) ================= */
const DATA_TITLES = { contacts: '👥  Contacts', calls: '📞  Call List', sms: '💬  SMS', gallery: '🖼️  Gallery' };
route('/data', async (params) => {
  if (!requireAuth()) return;
  const lic = License.cached();
  if (!License.paidOpen(lic)) {
    toast('This feature is locked. Activate a license to use it.');
    go('/license'); return;
  }
  const childId = params.get('child') || '';
  let section = params.get('section') || 'contacts';
  const kid = hubChildren.find(c => c.id === childId) ||
    (await Api.listChildren().catch(() => [])).find(c => c.id === childId);
  const childName = kid ? Api.displayName(kid) : '';
  const app = $app();
  const state = { items: [], page: 0, hasMore: false };

  function paint() {
    const hubMode = section !== 'gallery';
    app.innerHTML = `
    <div class="page">
      ${bandHtml(DATA_TITLES[section], childName)}
      ${hubMode ? `<div class="tabs">
        ${['contacts', 'calls', 'sms'].map(s =>
          `<button class="tab ${s === section ? 'active' : ''}" data-tab="${s}">${DATA_TITLES[s].replace(/^\S+\s+/, '')}</button>`).join('')}
      </div>` : ''}
      <div class="toolbar">
        <button class="btn btn-surface" id="d-pdf">${I.download.replace('stroke="#fff"', 'stroke="currentColor"')} Download PDF</button>
        <button class="btn btn-surface" id="d-retry">↻ Reload</button>
      </div>
      <div class="status-line" id="d-status">Loading…</div>
      <div id="d-box"></div>
      <button class="btn btn-surface loadmore" id="d-more" hidden>Load more</button>
      <button class="btn btn-surface" style="margin-top:14px" data-go="/hub">Back</button>
    </div>`;
    app.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => {
      section = t.dataset.tab; state.items = []; state.page = 0; paint(); load(0);
    });
    app.querySelector('#d-retry').onclick = () => { state.items = []; load(0); };
    app.querySelector('#d-pdf').onclick = () => exportPdf(section, childId, childName);
    app.querySelector('#d-more').onclick = () => load(state.page + 1);
    if (section === 'gallery') app.querySelector('#d-pdf').hidden = true;
  }

  async function load(p) {
    state.page = p;
    const status = app.querySelector('#d-status');
    const box = app.querySelector('#d-box');
    if (p === 0 && status) status.textContent = 'Loading…';
    try {
      const res = await Hub.dataRequest({
        childId, section, page: p,
        onStatus: (kind) => {
          if (kind === 'pending' && status) status.textContent = 'Waking the phone…';
        }
      });
      if (p === 0) state.items = res.items; else state.items.push(...res.items);
      state.hasMore = res.hasMore;
      renderDataItems(app, section, state, childId);
      const st = app.querySelector('#d-status');
      if (st) st.textContent = state.items.length
        ? `${state.items.length} item${state.items.length === 1 ? '' : 's'}` : '';
      const more = app.querySelector('#d-more');
      if (more) more.hidden = !state.hasMore;
    } catch (e) {
      showDataError(app, e, () => { state.items = []; load(0); }, section);
    }
  }
  paint();
  load(0);
});

function dataErrorText(reason) {
  switch (reason) {
    case 'permission': return 'Permission not given on the phone yet — open Family Call on that phone and allow it, then try again.';
    case 'permission_photos': return 'Photos on that phone are set to limited access. On that phone: Settings > Apps > Family Call > Permissions > Photos and videos > Allow all — then try again.';
    case 'offline': return 'The phone could not be woken. Check it has internet, then try again.';
    case 'timeout': return 'The phone did not answer in time. Try again.';
    case 'forbidden': case 'not_found': return 'This phone is not linked to your account.';
    default: return 'Something went wrong. Try again.';
  }
}
function showDataError(app, e, retry, section) {
  const status = app.querySelector('#d-status');
  const box = app.querySelector('#d-box');
  if (status) status.textContent = dataErrorText(e.message);
  if (box) {
    box.innerHTML = '';
    const b = el('<button class="btn btn-primary" style="margin-top:10px">Try again</button>');
    b.onclick = retry;
    box.appendChild(b);
  }
}

function renderDataItems(app, section, state, childId) {
  const box = app.querySelector('#d-box');
  if (!box) return;
  const items = state.items;
  if (!items.length) {
    box.innerHTML = `<div class="empty">${{
      contacts: 'No contacts found on the phone.', calls: "No calls in the phone's call list.",
      sms: 'No SMS found on the phone.', gallery: 'No photos found on the phone.'
    }[section] || 'Nothing found.'}</div>`;
    return;
  }
  if (section === 'gallery') {
    box.innerHTML = `<div class="gallery">${items.map((it, i) =>
      `<div class="gcell" data-photo="${i}">
         ${it.thumb ? `<img alt="" src="data:image/jpeg;base64,${it.thumb}">` : ''}
         <span class="save" data-save="${i}" title="Save photo">${I.download}</span>
       </div>`).join('')}</div>
       <div class="dim small" style="margin-top:8px">Newest: ${fmtDay(items[0].date || 0)}</div>`;
    box.querySelectorAll('[data-photo]').forEach(c => c.onclick = e => {
      if (e.target.closest('[data-save]')) return;
      viewPhoto(childId, items[Number(c.dataset.photo)]);
    });
    box.querySelectorAll('[data-save]').forEach(s => s.onclick = e => {
      e.stopPropagation();
      saveGalleryPhoto(childId, items[Number(s.dataset.save)]);
    });
    return;
  }
  box.innerHTML = '';
  for (const it of items) {
    let title = '', sub = '';
    if (section === 'contacts') {
      title = it.name || it.number || '';
      sub = it.number || '';
    } else if (section === 'calls') {
      const who = it.name || it.number || '';
      const arrow = { incoming: '↙ Incoming', outgoing: '↗ Outgoing', missed: '✖ Missed',
        rejected: '✖ Rejected', blocked: '🚫 Blocked' }[it.type] || 'Call';
      const dur = it.durationSec || 0;
      const durTxt = dur > 0 ? ` • ${Math.floor(dur / 60)}:${String(dur % 60).padStart(2, '0')}` : '';
      title = who; sub = `${arrow} • ${fmtDateTime(it.date)}${durTxt}`;
    } else if (section === 'sms') {
      const dir = it.type === 'sent' ? 'To' : 'From';
      title = `${dir}: ${it.address || ''} • ${fmtDateTime(it.date)}`;
      sub = it.body || '';
    }
    const row = el(`<div class="row-card"><div class="rt">${esc(title)}</div>
      ${sub && sub !== title ? `<div class="rs">${esc(sub)}</div>` : ''}</div>`);
    box.appendChild(row);
  }
}

async function fetchFullPhoto(childId, item) {
  const res = await Hub.dataRequest({
    childId, section: 'photo', photoId: item.id,
    onStatus: (kind, info) => {
      if (kind === 'photo') toast(`Loading photo… ${info.chunk + 1}/${info.total}`, 1200);
    }
  });
  return res; // {blob, name}
}
async function saveGalleryPhoto(childId, item) {
  try {
    toast('Loading photo…');
    const { blob, name } = await fetchFullPhoto(childId, item);
    downloadBlob(blob, name || ('photo-' + item.id + '.jpg'));
    if (!FC.inShell()) toast('Photo saved');
  } catch (e) { toast(dataErrorText(e.message)); }
}
async function viewPhoto(childId, item) {
  openModal(`<h3>Photo</h3><div class="m-sub"><span class="spinner"></span> Loading photo…</div>`);
  try {
    const { blob, name } = await fetchFullPhoto(childId, item);
    const url = URL.createObjectURL(blob);
    openModal(`
      <h3>${esc(name || 'Photo')}</h3>
      <div class="photo-view"><img src="${url}" alt=""></div>
      <div class="row2" style="margin-top:14px">
        <button class="btn btn-surface" data-close>Close</button>
        <button class="btn btn-primary" id="pv-save">Save</button>
      </div>`);
    document.querySelector('#pv-save').onclick = () => {
      downloadBlob(blob, name || ('photo-' + item.id + '.jpg'));
      if (!FC.inShell()) toast('Photo saved');
    };
  } catch (e) {
    openModal(`<h3>Photo</h3><div class="m-sub">${esc(dataErrorText(e.message))}</div>
      <button class="btn btn-surface" data-close>Close</button>`);
  }
}

/* Part D exports: a clean PDF of the COMPLETE list (owner order
   2026-12-03: every entry, A to Z — the export used to iterate only
   the pages the user had happened to load with "Load more", silently
   dropping the rest). The export now pages through the child itself
   until hasMore is false. The 500-page stop (50,000 entries) is a
   memory safety valve, far beyond any real phone's lists. */
async function exportPdf(section, childId, childName) {
  if (section !== 'contacts' && section !== 'calls' && section !== 'sms') {
    toast('PDF is available on Contacts, Call List and SMS'); return;
  }
  let items = [];
  try {
    toast('Preparing PDF…');
    for (let page = 0; page < 500; page++) {
      const res = await Hub.dataRequest({
        childId, section, page,
        onStatus: (kind) => { if (kind === 'pending') toast('Waking the phone…'); }
      });
      items.push(...res.items);
      if (!res.hasMore) break;
    }
  } catch (e) { toast(dataErrorText(e.message)); return; }
  if (!items.length) { toast('Nothing to export yet'); return; }
  const gen = 'Family Call — ' + (childName || '') + ' — ' + fmtDay(Date.now());
  let pdf;
  if (section === 'contacts') {
    pdf = makePdf({ title: 'Contacts', subtitle: gen,
      headers: ['Name', 'Number'],
      rows: items.map(c => [c.name || '', c.number || '']),
      colX: [42, 250], colW: [200, 300] });
  } else if (section === 'calls') {
    pdf = makePdf({ title: 'Call List', subtitle: gen,
      headers: ['Name / Number', 'Type', 'Date & Time', 'Duration'],
      rows: items.map(c => [
        (c.name || '') + (c.name && c.number ? '  ' : '') + (c.number || ''),
        c.type || '', fmtDateTime(c.date),
        c.durationSec ? `${Math.floor(c.durationSec / 60)}:${String(c.durationSec % 60).padStart(2, '0')}` : '—']),
      colX: [42, 262, 342, 482], colW: [215, 75, 135, 70] });
  } else if (section === 'sms') {
    pdf = makePdf({ title: 'SMS', subtitle: gen,
      headers: ['Direction', 'Number', 'Date & Time', 'Message'],
      rows: items.map(s => [s.type === 'sent' ? 'Sent' : 'Received', s.address || '',
        fmtDateTime(s.date), s.body || '']),
      colX: [42, 102, 222, 332], colW: [55, 115, 105, 220] });
  }
  downloadBlob(pdf, section + '-export.pdf');
  if (!FC.inShell()) toast('PDF downloaded');
}

/* ================= LOCATION (LocationActivity.kt) ================= */
route('/location', async (params) => {
  if (!requireAuth()) return;
  const childId = params.get('child') || '';
  const app = $app();
  app.innerHTML = `
  <div class="page">
    ${bandHtml('📍  Location', '')}
    <div id="loc-box"><div class="status-line">Loading location…</div></div>
    <button class="btn btn-primary" id="loc-maps" style="margin-top:14px;font-size:19px">Open in Google Maps</button>
    <button class="btn btn-surface" style="margin-top:12px" data-go="/hub">Back</button>
  </div>`;
  let mapsUrl = null;
  app.querySelector('#loc-maps').onclick = () => {
    if (!mapsUrl) { toast('No location received yet'); return; }
    window.open(mapsUrl, '_blank');
  };
  const box = app.querySelector('#loc-box');
  try {
    const kid = (await Api.listChildren()).find(c => c.id === childId);
    const sub = app.querySelector('.band .sub');
    if (sub && kid) sub.textContent = Api.displayName(kid);
    const loc = kid && kid.lastLocation;
    if (!kid || !loc || loc.lat === undefined || loc.lng === undefined) {
      box.innerHTML = `<div class="card" style="font-size:17px">No location received yet.<br><br>
        <span class="dim">While the child's phone is online, a fresh location arrives about every 5 minutes.</span></div>`;
      return;
    }
    mapsUrl = `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lng}`;
    box.innerHTML = `<div class="card">
      <div class="loc-big">Latitude: ${esc(loc.lat)}</div>
      <div class="loc-big">Longitude: ${esc(loc.lng)}</div>
      ${loc.accuracy ? `<div class="dim">Accuracy: about ${Math.round(loc.accuracy)} metres</div>` : ''}
      ${loc.ts ? `<div class="dim">Time: ${fmtDay(loc.ts)}, ${fmtClock(loc.ts)}</div>` : ''}
      <div class="dim" style="margin-top:6px">${kid.online ? 'Child is online now' : 'Child is offline — this is their last known location'}</div>
      <div class="dim">Battery: ${kid.battery >= 0 ? kid.battery + '%' : '—'}</div>
    </div>`;
  } catch (e) {
    box.innerHTML = `<div class="status-line">Could not load the location — check your internet and come back.</div>`;
  }
});

/* ================= CHATS ================= */
route('/chats', async () => {
  if (!requireAuth()) return;
  const app = $app();
  app.innerHTML = `
  <div class="page">
    ${bandHtml('💬  Chats', 'Your family conversations')}
    <div id="chat-list"><div class="status-line"><span class="spinner"></span> Loading…</div></div>
    <button class="btn btn-surface" style="margin-top:14px" data-go="/hub">Back</button>
  </div>`;
  const box = app.querySelector('#chat-list');
  try {
    const kids = hubChildren.length ? hubChildren : await Api.listChildren();
    if (!kids.length) { box.innerHTML = '<div class="empty">No family devices yet.</div>'; return; }
    box.innerHTML = '';
    for (const kid of kids) {
      const name = Api.displayName(kid);
      let preview = 'Tap to open the conversation', when = '';
      try {
        const hist = await Api.chatHistory(kid.id);
        const last = hist[hist.length - 1];
        if (last) {
          preview = last.kind === 'text' ? last.body :
            (last.kind === 'photo' ? '📷 Photo' : '📎 ' + (last.body || 'File'));
          when = fmtClock(last.ts);
        }
      } catch (e) {}
      const row = el(`<div class="card chat-list-row">
        <div class="av">${esc(name.trim().charAt(0).toUpperCase() || '?')}</div>
        <div style="min-width:0;flex:1"><div class="nm">${esc(name)}</div>
        <div class="pv">${esc(preview)}</div></div>
        <div class="dim small">${esc(when)}</div></div>`);
      row.onclick = () => go('/chat?child=' + encodeURIComponent(kid.id));
      box.appendChild(row);
    }
  } catch (e) {
    box.innerHTML = `<div class="status-line">${esc(e.message || 'Could not load.')}</div>`;
  }
});

route('/chat', async (params) => {
  if (!requireAuth()) return;
  const childId = params.get('child') || '';
  const kid = hubChildren.find(c => c.id === childId);
  const name = kid ? Api.displayName(kid) : 'Family';
  const app = $app();
  app.innerHTML = `
  <div class="page chat-page">
    <div class="chat-band">
      <button class="back" data-go="/chats">‹</button>
      <div><div class="nm">${esc(name)}</div>
      <div class="st" id="chat-conn">${kid && kid.online ? 'Online' : 'Last seen recently'}</div></div>
    </div>
    <div class="msgs" id="msgs"><div class="status-line center">Loading…</div></div>
    <form class="chat-input" id="chat-form">
      <input class="field" id="chat-text" placeholder="Type a message…" autocomplete="off">
      <button class="send-btn" type="submit" aria-label="Send">${I.send}</button>
    </form>
  </div>`;
  const msgsBox = app.querySelector('#msgs');
  const input = app.querySelector('#chat-text');
  const seenIds = new Set();
  let typingEl = null;

  function bubble(m) {
    const own = m.fromRole === 'parent';
    const b = el(`<div class="bubble ${own ? 'own' : 'other'}" data-mid="${esc(m.id)}">
      ${m.replySnippet ? `<span class="reply">${esc(m.replySnippet)}</span>` : ''}
      ${m.kind === 'photo' ? `<span data-photo="${esc(m.mediaId || '')}">📷 ${esc(m.body || 'Photo')}</span>`
        : m.kind === 'file' ? `📎 ${esc(m.body || 'File')}` : esc(m.body)}
      <span class="meta">${fmtClock(m.ts)}${own ? (m.read ? '  ✓✓ Seen' : '  ✓ Sent') : ''}</span></div>`);
    const ph = b.querySelector('[data-photo]');
    if (ph && m.mediaId) {
      Api.downloadMedia(m.mediaId).then(blob => {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(blob);
        img.alt = m.body || 'Photo';
        ph.replaceWith(img);
      }).catch(() => {});
    }
    return b;
  }
  function addMsg(m, scroll = true) {
    if (m.id && seenIds.has(m.id)) return;
    if (m.clientId && seenIds.has('c:' + m.clientId)) return;
    if (m.id) seenIds.add(m.id);
    if (m.clientId) seenIds.add('c:' + m.clientId);
    msgsBox.appendChild(bubble(m));
    if (scroll) msgsBox.scrollTop = msgsBox.scrollHeight;
  }
  try {
    const hist = await Api.chatHistory(childId);
    msgsBox.innerHTML = '';
    hist.forEach(m => addMsg(m, false));
    msgsBox.scrollTop = msgsBox.scrollHeight;
    if (!hist.length) msgsBox.innerHTML = '<div class="empty">No messages yet. Say hello!</div>';
    Api.markChatRead(childId).catch(() => {});
  } catch (e) {
    msgsBox.innerHTML = `<div class="status-line center">${esc(e.message || 'Could not load messages.')}</div>`;
  }
  const offMsg = Hub.on('chat_msg', m => {
    if (m.childId && m.childId !== childId) return;
    if (typingEl) { typingEl.remove(); typingEl = null; }
    if (msgsBox.querySelector('.empty')) msgsBox.innerHTML = '';
    addMsg({ id: m.id || '', fromRole: m.fromRole, kind: m.kind || 'text', body: m.body || '',
      mediaId: m.mediaId ?? null, ts: parseTs(m.ts), replyTo: m.replyTo ?? null,
      replySnippet: m.replySnippet ?? null, read: !!m.read, clientId: m.clientId || '' });
    if (m.fromRole === 'child') Api.markChatRead(childId).catch(() => {});
  });
  const offTyping = Hub.on('typing', m => {
    if (m.childId !== childId) return;
    if (m.on && !typingEl) {
      typingEl = el('<div class="typing">typing…</div>');
      msgsBox.appendChild(typingEl);
      msgsBox.scrollTop = msgsBox.scrollHeight;
    } else if (!m.on && typingEl) { typingEl.remove(); typingEl = null; }
  });
  const offRead = Hub.on('chat_read', () => { /* ticks refresh on next open */ });
  window.addEventListener('hashchange', function cleanup() {
    offMsg(); offTyping(); offRead();
    window.removeEventListener('hashchange', cleanup);
  });
  let typingTimer = null;
  input.addEventListener('input', () => {
    Hub.typing(childId, true);
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => Hub.typing(childId, false), 1800);
  });
  app.querySelector('#chat-form').onsubmit = e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    const clientId = 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const ok = Hub.chatSend(childId, 'text', text, { clientId });
    if (!ok) { toast('Not connected — check your internet and try again.'); return; }
    if (msgsBox.querySelector('.empty')) msgsBox.innerHTML = '';
    addMsg({ id: '', fromRole: 'parent', kind: 'text', body: text, mediaId: null,
      ts: Date.now(), replyTo: null, replySnippet: null, read: false, clientId });
    input.value = '';
    Hub.typing(childId, false);
  };
});

/* ================= LICENSE (LicenseActivity.kt + OnlineLicense.kt) ================= */
route('/license', async () => {
  if (!requireAuth()) return;
  const app = $app();
  app.innerHTML = `
  <div class="page">
    ${bandHtml('License', 'Family Call — Parent App')}
    <div id="lic-box"><div class="status-line"><span class="spinner"></span> Checking license…</div></div>
    <button class="btn btn-surface" style="margin-top:14px" data-go="/hub">Back</button>
  </div>`;
  const box = app.querySelector('#lic-box');
  const lic = await License.check().catch(() => License.cached());
  paintLicense(box, lic);
  clearInterval(window._licTicker);
  window._licTicker = setInterval(() => {
    if (parseHash().path !== '/license') {
      clearInterval(window._licTicker);
      stopPayTimers();
      window._payOpen = false;
      return;
    }
    /* A payment screen owns the box while it is open — the periodic
       repaint must not clobber it. */
    if (window._payOpen) return;
    paintLicense(box, License.cached());
  }, 20000);
});

/* Owner-final plan prices (2026-12-03) — shown as a price list on the
   license page and carried in the WhatsApp activation message. */
const FC_PLANS = [
  { code: 'M1', name: '1 Month', days: '30 days', usd: 10, price: '$10', perMonth: '$10/month', save: 0, perYear: '$120/year', bg: '#1E40AF' },
  { code: 'M3', name: '3 Months', days: '90 days', usd: 24, price: '$24', perMonth: '$8/month', save: 20, perYear: '$96/year', bg: '#047857' },
  { code: 'M6', name: '6 Months', days: '180 days', usd: 43, price: '$43', perMonth: '$7.17/month', save: 28, perYear: '$86/year', bg: '#6D28D9' },
  { code: 'Y1', name: '1 Year', days: '365 days', usd: 69, price: '$69', perMonth: '$5.75/month', save: 43, perYear: '$69/year', best: true, bg: '#C9A227', dark: true },
];
/* Owner-fixed bKash rate (2026-12-03): ৳127 per $1, no live fetch.
   Taka figures are the exact products usd × 127 — never rounded. */
const FC_BKASH_RATE = 127;
const planBkash = p => 'bKash ৳' + (p.usd * FC_BKASH_RATE).toLocaleString('en-US');
function planRowsHtml() {
  const box = p => {
    const main = p.dark ? '#1A1405' : '#FFFFFF';
    const dim = p.dark ? 'rgba(26,20,5,.72)' : 'rgba(255,255,255,.78)';
    return `
    <div class="plan-box" data-plan="${p.code}" style="cursor:pointer;background:${p.bg};border:${p.best ? '2px solid #8A6D1F' : '1px solid rgba(255,255,255,.18)'};border-radius:12px;padding:12px;color:${main}">
      <div style="display:flex;align-items:center;gap:6px">
        <div style="flex:1;font-size:15px;font-weight:700">${p.name}</div>
        ${p.best ? '<span style="background:#1A1405;color:#F5D67B;font-size:9px;font-weight:700;border-radius:8px;padding:3px 6px">BEST VALUE</span>' : ''}
      </div>
      <div style="font-size:12px;color:${dim}">${p.days}</div>
      <div style="font-size:22px;font-weight:700;padding-top:4px">${p.price}</div>
      <div style="font-size:13px;font-weight:700;padding-top:1px">${planBkash(p)}</div>
      <div style="font-size:12.5px;color:${dim}">${p.perMonth}</div>
      <div style="font-size:12.5px;font-weight:700;color:${p.save ? main : dim}">${p.save ? 'SAVE ' + p.save + '%' : 'No saving'}</div>
      <div style="font-size:12.5px;color:${dim}">${p.perYear}</div>
    </div>`;
  };
  return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding-top:10px">${FC_PLANS.map(box).join('')}</div>`;
}
function waPlanText(devId) {
  return 'Hello, I want to activate Family Call.\n' +
    'My Device ID: ' + devId + '\n\n' +
    'Plans:\n' +
    FC_PLANS.map(p => `- ${p.name} (${p.days}) - ${p.price}${p.best ? ' (Best Value)' : ''}${p.save ? ' — save ' + p.save + '%' : ''}`).join('\n') +
    '\n\nI want: ';
}

function paintLicense(box, lic) {
  if (!box) return;
  const devId = deviceId();
  let statusHtml = '';
  if (lic.word === 'banned') {
    statusHtml = `<div class="lic-status" style="color:var(--red)">Device Blocked</div>
      <div class="dim">Please contact us on WhatsApp.</div>`;
  } else if (lic.activated) {
    statusHtml = `<div class="lic-status" style="color:var(--green)">Active — ${esc(planLabel(lic.plan))}</div>
      <div class="dim">${timeLeftText(lic.remainingSec)}${lic.expiresUtc ? ' · Valid until ' + fmtDay(lic.expiresUtc) : ''}</div>
      <div class="progress"><i style="width:${Math.min(100, Math.max(2, lic.remainingSec / (365 * 864) / 10))}%"></i></div>`;
  } else if (lic.word === 'trial') {
    statusHtml = `<div class="lic-status">Free Trial</div>
      <div class="dim">${timeLeftText(lic.remainingSec)}</div>
      <div class="progress"><i style="width:${Math.min(100, Math.max(2, lic.remainingSec / 864))}%"></i></div>`;
  } else if (lic.known) {
    statusHtml = `<div class="lic-status" style="color:var(--red)">Trial Ended</div>
      <div class="dim">Activate a license to keep using Family Call.</div>`;
  } else {
    statusHtml = `<div class="lic-status">Not checked yet</div>
      <div class="dim">Connect to the internet so we can check your license.</div>`;
  }
  /* Owner rule 2026-12-02: once ACTIVATED, the key-entry box is hidden —
     only status, Device ID and the contact buttons remain. */
  box.innerHTML = `
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700">STATUS</div>
    ${statusHtml}
  </div>
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700">YOUR DEVICE ID</div>
    <div class="devid-row" style="margin-top:6px">
      <div class="devid">${esc(devId)}</div>
      <button class="copy-btn" id="lic-copy">COPY</button>
    </div>
    <div class="dim small" style="margin-top:8px">Send this ID to us to get your license key.</div>
  </div>
  ${lic.activated ? '' : `
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700;margin-bottom:10px">LICENSE KEY</div>
    <input class="input" id="lic-key" placeholder="Paste your license key here…" autocomplete="off">
    <div class="error" id="lic-err" hidden></div>
    <button class="btn btn-primary" id="lic-activate">ACTIVATE LICENSE</button>
    <div class="dim small center" style="margin-top:9px">One license works on this device only.</div>
  </div>`}
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700">PLANS &amp; PRICES</div>
    <div class="dim small" style="margin-top:2px">Tap a plan to pay online — USDT (automatic) or bKash.</div>
    ${planRowsHtml()}
  </div>
  <div style="margin-top:16px">
    <button class="btn big3d" id="lic-wa" style="background:linear-gradient(180deg,#3BE07B,#25D366);box-shadow:0 4px 0 #128C4B,0 8px 16px rgba(0,0,0,.4);color:#06330F">
      <span><small>LIVE SUPPORT</small>ON WHATSAPP</span></button>
  </div>`;
  box.querySelector('#lic-copy').onclick = () => {
    copyWithToast(devId, 'Device ID copied', box.querySelector('.devid-row'));
  };
  box.querySelector('#lic-wa').onclick = () => {
    const msg = encodeURIComponent(waPlanText(devId));
    window.open(`https://wa.me/${FC.whatsappNumber}?text=${msg}`, '_blank');
  };
  box.querySelectorAll('.plan-box').forEach(b => {
    b.onclick = () => showPayChooser(box, b.dataset.plan);
  });
  const actBtn = box.querySelector('#lic-activate');
  if (actBtn) actBtn.onclick = async () => {
    const key = box.querySelector('#lic-key').value.trim();
    const err = box.querySelector('#lic-err');
    if (!key) { toast('Paste your license key first'); return; }
    actBtn.disabled = true; actBtn.innerHTML = '<span class="spinner"></span> Checking…';
    err.hidden = true;
    const st = await License.check(key).catch(() => null);
    if (st && st.activated) {
      toast('License activated');
      paintLicense(box, st);
      return;
    }
    actBtn.disabled = false; actBtn.textContent = 'ACTIVATE LICENSE';
    err.textContent = st && st.word === 'banned'
      ? 'This device has been blocked. Please contact us on WhatsApp.'
      : 'This key was not accepted for this device. Check the key, or send us the Device ID above.';
    err.hidden = false;
  };
}

/* ================= PAYMENTS (PAYMENTS-APP-SPEC / BKASH-APP-SPEC, 2026-12-03) =================
   The same two flows as the Android shell's PaymentActivity, behind
   the same plan boxes: USDT (BEP20) TXID claim and bKash one-tap
   approve. While a payment screen is open it owns #lic-box
   (window._payOpen) and the license ticker leaves it alone. */
function stopPayTimers() {
  if (window._payPoll) clearInterval(window._payPoll);
  if (window._payTick) clearInterval(window._payTick);
  window._payPoll = window._payTick = null;
}
function backToLicense(box) {
  stopPayTimers();
  window._payOpen = false;
  paintLicense(box, License.cached());
}
const payBackHtml = '<button class="btn btn-surface" id="pay-back" style="margin-top:14px">← Back to license</button>';
function wirePayBack(box) {
  const b = box.querySelector('#pay-back');
  if (b) b.onclick = () => backToLicense(box);
}
function planOf(code) { return FC_PLANS.find(p => p.code === code) || FC_PLANS[1]; }

function showPayChooser(box, planCode) {
  stopPayTimers();
  window._payOpen = true;
  const p = planOf(planCode);
  box.innerHTML = `
  <div class="card">
    <div class="lic-status">Pay for ${esc(p.name)}</div>
    <div class="dim">${esc(p.days)} — ${esc(p.price)}. Choose how to pay:</div>
    <button class="btn btn-primary" id="pay-m-usdt" style="margin-top:14px">Pay with USDT (BEP20) — automatic</button>
    <button class="btn" id="pay-m-bkash" style="margin-top:10px;background:linear-gradient(180deg,#F45096,#C40E60);color:#fff;box-shadow:0 4px 0 #7A0A41,0 8px 16px rgba(0,0,0,.4)">Pay with bKash — Send Money</button>
    <div class="dim small center" style="margin-top:10px">USDT activates by itself in a few minutes. bKash activates when the admin approves your TrxID.</div>
  </div>
  ${payBackHtml}`;
  wirePayBack(box);
  box.querySelector('#pay-m-usdt').onclick = () => renderUsdtPay(box, planCode);
  box.querySelector('#pay-m-bkash').onclick = () => renderBkashPay(box, planCode);
}

/* ---------- USDT (TXID claim — owner decision, 2026-12-03) ----------
   Clean plan price, no unique-amount cents code: the customer sends
   exactly the plan price to the wallet, pastes the on-chain
   Transaction ID, and the panel verifies it — checking → approved,
   or admin_review (the admin matches it by hand), or rejected with
   a plain-words reason. */
const USDT_ADDRESS = '0x0058af0c2aec9e514de91521a415ad336910a69d';
const USDT_TXID_RE = /^(0x)?[0-9a-fA-F]{64}$/;
const USDT_STATUSES = ['checking', 'approved', 'admin_review', 'rejected'];
/* A status response is only trusted when it carries the claim shape.
   A legacy panel answering usdt_status with a plain license-check
   JSON (ok:true, no claim field) must render the error card, never a
   broken screen — the same guard philosophy as the bKash flow. */
function usdtStatusOk(st) {
  return !!(st && st.ok && ('claim' in st) &&
    (st.claim === null ||
      (st.claim && USDT_STATUSES.includes(st.claim.status))));
}
function payErrorCard(box, msg, retryFn) {
  box.innerHTML = `<div class="card"><div class="lic-status">Could not continue</div>
    <div class="dim">${msg}</div>
    <button class="btn btn-primary" id="pay-retry" style="margin-top:12px">TRY AGAIN</button></div>${payBackHtml}`;
  wirePayBack(box);
  box.querySelector('#pay-retry').onclick = retryFn;
}
async function renderUsdtPay(box, planCode) {
  stopPayTimers();
  window._payOpen = true;
  box.innerHTML = `<div class="card"><div class="status-line"><span class="spinner"></span> Checking…</div></div>${payBackHtml}`;
  wirePayBack(box);
  const st = await Pay.usdtStatus().catch(() => null);
  if (!window._payOpen) return;
  if (!usdtStatusOk(st)) {
    payErrorCard(box,
      'Could not load the payment details. Check your internet and try again.',
      () => renderUsdtPay(box, planCode));
    return;
  }
  if (st.claim) { renderUsdtStatus(box, planCode, st); return; }
  renderUsdtForm(box, planCode);
}
function renderUsdtForm(box, planCode) {
  stopPayTimers();
  window._payOpen = true;
  const p = planOf(planCode);
  box.innerHTML = `
  <div class="card">
    <div style="font-size:24px;font-weight:800">Pay with USDT</div>
    <div style="margin-top:8px"><span style="background:${p.bg};color:#fff;font-size:13px;font-weight:700;border-radius:9px;padding:5px 10px">${esc(p.name)} — ${esc(p.price)}</span></div>
  </div>
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700">Wallet address — BEP20 network only</div>
    <div class="devid-row" style="margin-top:6px">
      <div style="flex:1;font-size:13px;font-family:monospace;word-break:break-all">${USDT_ADDRESS}</div>
      <button class="copy-btn" id="usdt-copy-addr">COPY ADDRESS</button>
    </div>
  </div>
  <div class="card" style="background:var(--danger-bg);border-color:#5B2333;padding:10px 14px">
    <div style="color:var(--red);font-weight:700;font-size:13.5px">⚠ Binance: use Withdraw (BEP20) only</div>
  </div>
  <div class="card">
    <div style="font-weight:700;font-size:17px">How to pay</div>
    <div class="dim" style="margin-top:6px">1. Send exactly ${esc(p.price)} USDT to this address</div>
    <div class="dim" style="margin-top:5px">2. Copy the Transaction ID (TxID) from Binance</div>
    <div class="dim" style="margin-top:5px">3. Paste it below and tap Submit</div>
  </div>
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700;margin-bottom:8px">TRANSACTION ID (TXID)</div>
    <input class="input" id="usdt-txid" placeholder="Paste the TxID here…" autocomplete="off">
    <div class="error" id="usdt-err" hidden style="margin-top:12px"></div>
    <button class="btn btn-primary" id="usdt-submit" disabled style="margin-top:14px;font-size:17px">SUBMIT</button>
  </div>
  ${payBackHtml}`;
  wirePayBack(box);
  box.querySelector('#usdt-copy-addr').onclick = () =>
    copyWithToast(USDT_ADDRESS, 'Address copied',
      box.querySelector('#usdt-copy-addr').closest('.devid-row'));
  const txIn = box.querySelector('#usdt-txid');
  const submit = box.querySelector('#usdt-submit');
  const err = box.querySelector('#usdt-err');
  const sync = () => { submit.disabled = !USDT_TXID_RE.test(txIn.value.trim()); };
  txIn.addEventListener('input', sync);
  submit.onclick = async () => {
    submit.disabled = true; submit.textContent = 'SUBMITTING…';
    err.hidden = true;
    const txid = txIn.value.trim();
    const r = await Pay.usdtClaim(planCode, txid).catch(() => null);
    if (r && r.ok && USDT_STATUSES.includes(r.status)) {
      renderUsdtStatus(box, planCode, {
        claim: { plan: planCode, txid, status: r.status,
          reason: r.reason || '', created_utc: Math.floor(Date.now() / 1000) },
        license_active: !!r.license_active });
      return;
    }
    submit.disabled = false; submit.textContent = 'SUBMIT';
    const code = r && r.error;
    if (code === 'CLAIM_ALREADY_OPEN') { renderUsdtPay(box, planCode); return; }
    err.textContent = code === 'INVALID_TXID'
      ? 'That Transaction ID does not look right. Copy it exactly from Binance.'
      : code === 'DUPLICATE_TXID'
        ? 'This Transaction ID has already been used. If this is your payment, contact the admin on WhatsApp.'
        : 'Could not submit. Check your internet and try again.';
    err.hidden = false;
  };
}
function renderUsdtStatus(box, planCode, st) {
  stopPayTimers();
  window._payOpen = true;
  const c = st.claim || {};
  const p = planOf(c.plan || planCode);
  if (c.status === 'approved' || st.license_active) {
    box.innerHTML = `
    <div class="card">
      <div class="lic-status" style="font-size:20px;text-align:center">✅ Payment confirmed — your plan is Active</div>
      <button class="btn btn-primary" id="pay-done" style="margin-top:14px">DONE</button>
    </div>`;
    box.querySelector('#pay-done').onclick = async () => {
      await License.check().catch(() => {});
      backToLicense(box);
    };
    return;
  }
  if (c.status === 'rejected') {
    const msg = encodeURIComponent('Hello, my Family Call USDT payment was not approved.\nMy Device ID: ' + deviceId() + '\nTxID: ' + (c.txid || ''));
    box.innerHTML = `
    <div class="card">
      <div class="lic-status" style="font-size:20px;text-align:center">❌ This payment could not be confirmed</div>
      ${c.reason ? `<div class="dim center" style="margin-top:6px">${esc(c.reason)}</div>` : ''}
      <div class="dim center" style="margin-top:6px">If you believe this is a mistake, message the admin on WhatsApp with your TxID.</div>
      <a class="btn btn-surface" style="margin-top:12px;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${FC.whatsappNumber}?text=${msg}">MESSAGE ON WHATSAPP</a>
      <button class="btn btn-primary" id="usdt-again" style="margin-top:10px">PAY AGAIN</button>
    </div>
    ${payBackHtml}`;
    wirePayBack(box);
    box.querySelector('#usdt-again').onclick = () => renderUsdtForm(box, c.plan || planCode);
    return;
  }
  const reviewing = c.status === 'admin_review';
  box.innerHTML = `
  <div class="card">
    <div class="lic-status" style="font-size:20px;text-align:center">${reviewing
      ? '🧾 Payment received — the admin is checking it'
      : '⏳ Checking your payment… usually a few minutes'}</div>
    <div class="dim" style="margin-top:8px">Plan: ${esc(p.name)} (${esc(p.price)})<br>TxID: ${esc(c.txid || '')}<br>Sent: ${c.created_utc ? fmtDateTime(c.created_utc * 1000) : ''}</div>
    <div class="dim center" style="margin-top:10px">Keep this screen open — your plan activates by itself as soon as the payment is confirmed.</div>
  </div>
  ${payBackHtml}`;
  wirePayBack(box);
  const pollOnce = async () => {
    const s2 = await Pay.usdtStatus().catch(() => null);
    if (!s2 || !usdtStatusOk(s2) || !window._payOpen) return;
    if (!s2.claim) return;
    if (s2.claim.status !== c.status || s2.license_active) {
      renderUsdtStatus(box, planCode, s2);
    }
  };
  /* Exposed for the QA harness: one poll tick without waiting 20 s. */
  window._payPollFn = pollOnce;
  window._payPoll = setInterval(pollOnce, 20000);
}

/* ---------- bKash ---------- */
const bkTaka = v => 'Tk ' + Number(v || 0).toLocaleString('en-US');
const bkGroupNum = n => n && n.length === 11 ? n.slice(0, 5) + '-' + n.slice(5) : (n || '');
async function renderBkashPay(box, planCode) {
  stopPayTimers();
  window._payOpen = true;
  box.innerHTML = `<div class="card"><div class="status-line"><span class="spinner"></span> Checking…</div></div>${payBackHtml}`;
  wirePayBack(box);
  const st = await Pay.bkashStatus().catch(() => null);
  if (!window._payOpen) return;
  if (st && st.ok && st.claim) { renderBkashStatus(box, planCode, st); return; }
  renderBkashQuote(box, planCode);
}
async function renderBkashQuote(box, planCode) {
  stopPayTimers();
  window._payOpen = true;
  box.innerHTML = `<div class="card"><div class="status-line"><span class="spinner"></span> Loading payment details…</div></div>${payBackHtml}`;
  wirePayBack(box);
  const q = await Pay.bkashQuote(planCode).catch(() => null);
  if (!window._payOpen) return;
  /* Field defect (owner, 2026-12-03): an outdated panel answers
     bkash_quote with a plain license-check JSON — ok:true but no
     quote fields. Never render a quote screen from an unvalidated
     payload: taka 0 and a COPY button copying "undefined" is worse
     than an honest error card. */
  const qOk = q && q.ok && Number(q.taka_amount) > 0 &&
    /^01\d{9}$/.test(String(q.bkash_number || '').replace(/\D/g, ''));
  if (!qOk) {
    const rate = q && q.error === 'RATE_UNAVAILABLE';
    box.innerHTML = `<div class="card"><div class="lic-status">Could not continue</div>
      <div class="dim">${rate
        ? 'bKash payments are briefly unavailable. Try again in a few minutes — the USDT option still works.'
        : 'Could not load the payment details. Check your internet and try again.'}</div>
      <button class="btn btn-primary" id="pay-retry" style="margin-top:12px">TRY AGAIN</button></div>${payBackHtml}`;
    wirePayBack(box);
    box.querySelector('#pay-retry').onclick = () => renderBkashQuote(box, planCode);
    return;
  }
  const p = planOf(planCode);
  box.innerHTML = `
  <div style="background:linear-gradient(180deg,#5A0B31,#2A0716);border-radius:20px;padding:16px 18px 18px">
    <div style="font-size:26px;font-weight:800;color:#fff">Pay with bKash</div>
    <div style="font-size:15px;color:#F3C8DC;margin-top:3px">Send money — then submit the TrxID</div>
  </div>
  <div class="card" style="margin-top:12px">
    <div style="display:flex;align-items:center">
      <div style="flex:1;font-size:16px;font-weight:700">${esc(q.plan_label)} — ${esc(p.days)}</div>
      <div class="dim">$${esc(q.price_usd)} plan</div>
    </div>
  </div>
  <div class="card" style="border-color:#E2136E">
    <div class="dim small">Send this amount</div>
    <div style="display:flex;align-items:center">
      <div style="flex:1;font-size:36px;font-weight:800">${bkTaka(q.taka_amount)}</div>
      <div style="font-size:20px;font-weight:800;color:#FF6EAA">bKash</div>
    </div>
    <div class="dim small" style="margin-top:2px">Rate: $1 = ৳${FC_BKASH_RATE} (fixed rate)</div>
    <div class="dim small" style="margin-top:12px">Send Money to this number:</div>
    <div class="devid-row" style="margin-top:4px">
      <div style="flex:1;font-size:21px;font-weight:800;color:#F5D67B;font-family:monospace">${esc(bkGroupNum(q.bkash_number))}</div>
      <button class="copy-btn" id="bk-copy">COPY</button>
    </div>
    <div class="dim small" style="margin-top:8px">This amount is fixed for you for 1 hour.</div>
  </div>
  <div class="card">
    <div style="font-weight:700;font-size:17px">How to pay</div>
    <div class="dim" style="margin-top:6px">1. Open the bKash app — tap Send Money</div>
    <div class="dim" style="margin-top:5px">2. Enter the number above and amount ${bkTaka(q.taka_amount)}</div>
    <div class="dim" style="margin-top:5px">3. After sending, copy the TrxID from bKash</div>
    <div class="dim" style="margin-top:5px">4. Paste it below and tap Submit</div>
  </div>
  <div class="card">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700;margin-bottom:8px">TRANSACTION ID (TRXID)</div>
    <input class="input" id="bk-trx" placeholder="e.g. 9HX7K2LM4P" autocomplete="off">
    <div class="dim small" style="letter-spacing:1.2px;font-weight:700;margin:12px 0 8px">YOUR BKASH NUMBER</div>
    <input class="input" id="bk-sender" placeholder="01XXXXXXXXX" autocomplete="off" inputmode="tel">
    <div class="error" id="bk-err" hidden style="margin-top:12px"></div>
    <button class="btn" id="bk-submit" disabled style="margin-top:14px;background:linear-gradient(180deg,#F45096,#C40E60);color:#fff;box-shadow:0 4px 0 #7A0A41,0 8px 16px rgba(0,0,0,.4);font-size:17px">SUBMIT FOR APPROVAL</button>
    <div class="dim small center" style="margin-top:10px">After you submit, the admin checks and approves — your plan activates right after approval.</div>
  </div>
  ${payBackHtml}`;
  wirePayBack(box);
  box.querySelector('#bk-copy').onclick = () =>
    copyWithToast(q.bkash_number, 'bKash number copied',
      box.querySelector('#bk-copy').closest('.devid-row'));
  const trxIn = box.querySelector('#bk-trx');
  const senderIn = box.querySelector('#bk-sender');
  const submit = box.querySelector('#bk-submit');
  const err = box.querySelector('#bk-err');
  const sync = () => {
    const cleaned = trxIn.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned !== trxIn.value) trxIn.value = cleaned;
    submit.disabled = !(trxIn.value.length >= 8 && senderIn.value.trim().length >= 11);
  };
  trxIn.addEventListener('input', sync);
  senderIn.addEventListener('input', sync);
  submit.onclick = async () => {
    submit.disabled = true; submit.textContent = 'SUBMITTING…';
    err.hidden = true;
    const r = await Pay.bkashClaim(planCode, trxIn.value.trim(), senderIn.value.trim()).catch(() => null);
    if (r && r.ok) {
      renderBkashStatus(box, planCode, { claim: {
        id: r.claim_id, plan_code: r.plan_code, taka_amount: r.taka_amount,
        rate_bdt: r.rate_bdt, trxid: r.trxid, sender_number: r.sender_number,
        status: 'pending', created_utc: r.created_utc, decided_utc: 0 },
        license_active: false, license_expires_utc: 0 });
      return;
    }
    submit.disabled = false; submit.textContent = 'SUBMIT FOR APPROVAL';
    const code = r && r.error;
    if (code === 'CLAIM_ALREADY_OPEN') { renderBkashPay(box, planCode); return; }
    if (code === 'QUOTE_EXPIRED') {
      toast('The price was refreshed — check the amount and submit again.');
      renderBkashQuote(box, planCode);
      return;
    }
    err.textContent = code === 'INVALID_TRXID'
      ? 'That Transaction ID does not look right. Copy it exactly from bKash (10 letters/digits).'
      : code === 'INVALID_SENDER_NUMBER'
        ? 'Enter the bKash number you sent the money from.'
        : code === 'DUPLICATE_TRXID'
          ? 'This transaction ID has already been used. If this is your payment, contact the admin on WhatsApp.'
          : 'Could not submit. Check your internet and try again.';
    err.hidden = false;
  };
}
function renderBkashStatus(box, planCode, st) {
  stopPayTimers();
  window._payOpen = true;
  const c = st.claim || {};
  const p = planOf(c.plan_code || planCode);
  if (c.status === 'approved' || st.license_active) {
    box.innerHTML = `
    <div class="card">
      <div class="lic-status" style="font-size:20px;text-align:center">✅ Approved — your plan is Active</div>
      ${st.license_expires_utc ? `<div class="dim center">Valid until ${fmtDay(st.license_expires_utc * 1000)}</div>` : ''}
      <button class="btn btn-primary" id="pay-done" style="margin-top:14px">DONE</button>
    </div>`;
    box.querySelector('#pay-done').onclick = async () => {
      await License.check().catch(() => {});
      backToLicense(box);
    };
    return;
  }
  if (c.status === 'rejected') {
    const msg = encodeURIComponent('Hello, my Family Call bKash payment was not approved.\nMy Device ID: ' + deviceId() + '\nTrxID: ' + (c.trxid || ''));
    box.innerHTML = `
    <div class="card">
      <div class="lic-status" style="font-size:20px;text-align:center">❌ This payment could not be approved</div>
      <div class="dim center">If you believe this is a mistake, message the admin on WhatsApp with your TrxID.</div>
      <a class="btn btn-surface" style="margin-top:12px;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/${FC.whatsappNumber}?text=${msg}">MESSAGE ON WHATSAPP</a>
      <button class="btn btn-primary" id="bk-again" style="margin-top:10px">PAY AGAIN</button>
    </div>
    ${payBackHtml}`;
    wirePayBack(box);
    box.querySelector('#bk-again').onclick = () => renderBkashQuote(box, c.plan_code || planCode);
    return;
  }
  box.innerHTML = `
  <div class="card">
    <div class="lic-status" style="font-size:20px;text-align:center">⏳ Waiting for approval…</div>
    <div class="dim" style="margin-top:8px">Plan: ${esc(p.name)}<br>Amount: ${bkTaka(c.taka_amount)}<br>TrxID: ${esc(c.trxid || '')}<br>From: ${esc(c.sender_number || '')}<br>Submitted: ${c.created_utc ? fmtDateTime(c.created_utc * 1000) : ''}</div>
    <div class="dim center" style="margin-top:10px">The admin has been notified. Your plan activates as soon as he approves — usually within a short time.</div>
  </div>
  ${payBackHtml}`;
  wirePayBack(box);
  window._payPoll = setInterval(async () => {
    const s2 = await Pay.bkashStatus().catch(() => null);
    if (!s2 || !s2.ok || !window._payOpen) return;
    if (s2.claim && s2.claim.status !== 'pending') renderBkashStatus(box, planCode, s2);
    else if (s2.license_active) renderBkashStatus(box, planCode, s2);
  }, 30000);
}

/* ================= ALERTS (AlertsActivity.kt / events) ================= */
route('/alerts', async (params) => {
  if (!requireAuth()) return;
  const childId = params.get('child') || '';
  const kid = hubChildren.find(c => c.id === childId);
  const app = $app();
  app.innerHTML = `
  <div class="page">
    ${bandHtml('🔔  Alerts', kid ? Api.displayName(kid) : '')}
    <div id="al-box"><div class="status-line"><span class="spinner"></span> Loading…</div></div>
    <button class="btn btn-surface" style="margin-top:14px" data-go="/hub">Back</button>
  </div>`;
  const box = app.querySelector('#al-box');
  try {
    const events = await Api.listEvents(childId);
    if (!events.length) { box.innerHTML = '<div class="empty">No alerts yet.</div>'; return; }
    box.innerHTML = '';
    for (const e of events) {
      box.appendChild(el(`<div class="row-card"><div class="rt">${esc(e.detail || e.type || 'Event')}</div>
        <div class="rs">${fmtDateTime(e.ts)}</div></div>`));
    }
  } catch (e) {
    box.innerHTML = `<div class="status-line">${esc(e.message || 'Could not load alerts.')}</div>`;
  }
});

/* ================= SETTINGS (SettingsActivity.kt, simplified) ================= */
route('/settings', async () => {
  if (!requireAuth()) return;
  const app = $app();
  const lic = License.cached();
  const initial = (store.parentName || 'P').trim().charAt(0).toUpperCase() || 'P';
  app.innerHTML = `
  <div class="page">
    ${bandHtml('Settings', 'Family Call Parent')}
    <div class="card">
      <div style="display:flex;gap:13px;align-items:center">
        <div class="hero-av">${esc(initial)}</div>
        <div><div style="font-size:18px;font-weight:800">${esc(store.parentName || 'Parent')}</div>
        <div class="dim">${esc(store.parentPhone || '')}</div></div>
      </div>
    </div>
    <div class="card">
      <div class="kv"><span class="k">Account name</span><span class="v">${esc(store.parentName || '—')}</span></div>
      <div class="kv"><span class="k">Mobile number</span><span class="v">${esc(store.parentPhone || '—')}</span></div>
      <div class="kv"><span class="k">License</span><span class="v">${lic.activated
        ? 'Active — ' + esc(planLabel(lic.plan)) : lic.word === 'trial'
        ? 'Free Trial · ' + timeLeftText(lic.remainingSec) : 'Not active'}</span></div>
      <div class="kv"><span class="k">Device ID</span><span class="v">${esc(deviceId())}</span></div>
      <div class="kv"><span class="k">Server</span><span class="v">${esc(FC.serverBase.replace('https://', ''))}</span></div>
    </div>
    <button class="btn btn-license3d" style="margin-top:16px" data-go="/license">License & Activation</button>
    <button class="btn btn-surface" style="margin-top:12px" data-go="/chats">Chats</button>
    <div id="set-alerts"></div>
    <div id="set-remove"></div>
    <button class="btn btn-danger" id="set-logout" style="margin-top:12px">Log Out</button>
    <button class="btn btn-surface" style="margin-top:12px" data-go="/hub">Back</button>
    <div class="dim small center" style="margin-top:20px">Family Call Parent — web<br>CR DIGITAL NETWORK</div>
  </div>`;
  app.querySelector('#set-logout').onclick = () => {
    Hub.stop(); store.token = ''; go('/auth');
  };
  (async () => {
    try {
      const kids = hubChildren.length ? hubChildren : await Api.listChildren();
      const box = app.querySelector('#set-alerts');
      if (box && kids.length) {
        box.innerHTML = kids.map(k =>
          `<button class="btn btn-surface" style="margin-top:12px" data-alerts="${esc(k.id)}">Alerts — ${esc(Api.displayName(k))}</button>`).join('');
        box.querySelectorAll('[data-alerts]').forEach(b => {
          b.onclick = () => go('/alerts?child=' + encodeURIComponent(b.dataset.alerts));
        });
      }
      const rbox = app.querySelector('#set-remove');
      if (rbox && kids.length) {
        rbox.innerHTML = kids.map(k =>
          `<button class="btn btn-danger" style="margin-top:12px" data-remove="${esc(k.id)}">Remove ${esc(Api.displayName(k))}</button>`).join('');
        rbox.querySelectorAll('[data-remove]').forEach(b => {
          b.onclick = () => {
            const kid = kids.find(k => k.id === b.dataset.remove);
            if (kid) confirmRemove(kid);
          };
        });
      }
    } catch (_) { /* alerts entry is best-effort */ }
  })();
});

/* ============ fixed-size lock (owner, 2026-12-03) ============
   The app renders at one fixed size on mobile: no pinch zoom, no
   double-tap zoom, no rubber-band scaling. One-finger scrolling is
   deliberately untouched — only multi-touch moves are blocked. */
(function lockZoom() {
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('touchmove', e => {
    if (e.touches.length > 1) e.preventDefault();
  }, { passive: false });
  document.addEventListener('dblclick', e => e.preventDefault());
})();

/* ================= boot ================= */
(function boot() {
  if (store.token) {
    Hub.start();
    License.check().catch(() => {});
  }
  if (!location.hash) location.hash = store.token ? '/hub' : '/auth';
  render();
})();
