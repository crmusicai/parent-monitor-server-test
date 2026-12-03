/* Family Call — Web Parent (Phase 1): config + small utilities.
   Protocol mirrors the Android parent app (premium v3.0 tree):
   Api.kt / Config.kt / HubService.kt / OnlineLicense.kt. */
'use strict';

const FC = {
  /* Call server base. Default = TEST server (Phase 1 rule: production
     untouched). The Phase-2 shell may override via window.FC_SERVER_BASE
     or localStorage 'fc_server_base'. */
  serverBase: (window.FC_SERVER_BASE ||
    localStorage.getItem('fc_server_base') ||
    'https://parent-monitor-server-test.onrender.com').replace(/\/+$/, ''),
  licenseApi: 'https://crdigitalnetwork.com/fc-license/api.php',
  /* No website contact route: removed 2026-12-03 (owner order) —
     WhatsApp below is the only contact route on the license page. */
  whatsappNumber: '8801713439594',                          // Config.kt SUPPORT_WHATSAPP_NUMBER
  clientVersion: 'web-1.0',
  versionCode: 1,
  demo: new URLSearchParams(location.search).get('demo') === '1'
};
FC.wsBase = FC.serverBase.replace(/^http/, 'ws');

/* ---- persistent local state (the shell will own these in Phase 2) ---- */
const store = {
  get token() { return localStorage.getItem('fc_token') || ''; },
  set token(v) { v ? localStorage.setItem('fc_token', v) : localStorage.removeItem('fc_token'); },
  get parentName() { return localStorage.getItem('fc_parent_name') || ''; },
  set parentName(v) { localStorage.setItem('fc_parent_name', v || ''); },
  get parentPhone() { return localStorage.getItem('fc_parent_phone') || ''; },
  set parentPhone(v) { localStorage.setItem('fc_parent_phone', v || ''); }
};

/* Device ID for the license panel. On Android it is derived from
   ANDROID_ID (LicenseCore.deviceCode) — a web page cannot read that.
   Phase 2: the shell injects window.FC_DEVICE_ID before load.
   Phase 1 fallback: a persistent locally generated code, same display
   format (PC-XXXX-XXXX), so the license flow can be reviewed. */
function deviceId() {
  if (window.FC_DEVICE_ID) return window.FC_DEVICE_ID;
  let d = localStorage.getItem('fc_device_id');
  if (!d) {
    const alpha = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford-ish, as the app
    const pick = n => Array.from({ length: n }, () =>
      alpha[Math.floor(Math.random() * alpha.length)]).join('');
    d = 'PC-' + pick(4) + '-' + pick(4);
    localStorage.setItem('fc_device_id', d);
  }
  return d;
}

/* ---- tiny DOM helpers ---- */
const $app = () => document.getElementById('app');
function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
let toastTimer = null;
function toast(msg, ms = 2600) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, ms);
}
function fmtDateTime(ms) {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleString('en-GB',
      { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) { return ''; }
}
function fmtDay(ms) {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleDateString('en-GB',
      { day: '2-digit', month: 'short', year: 'numeric' });
  } catch (e) { return ''; }
}
function fmtClock(ms) {
  if (!ms) return '';
  try {
    return new Date(ms).toLocaleTimeString('en-GB',
      { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch (e) { return ''; }
}
/* ts on the wire may be epoch millis or an ISO string (Api.kt parseTsMs). */
function parseTs(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v);
    if (!Number.isNaN(n) && v.trim() !== '') return n;
    const p = Date.parse(v);
    return Number.isNaN(p) ? 0 : p;
  }
  return 0;
}
function timeLeftText(sec) {
  sec = Math.max(0, Math.floor(sec));
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
  if (d > 0) return d + (d === 1 ? ' day ' : ' days ') + h + 'h left';
  if (h > 0) return h + 'h ' + m + 'm left';
  return m + 'm left';
}
/* Clipboard, WebView-proof (owner field report, 2026-12-03): the
   old copyText awaited the async Clipboard API FIRST — by the time
   it resolved, the user-gesture context was gone and the Android
   WebView routinely denied it, so the copy buttons silently did
   nothing. New order:
   1) LEGACY, SYNCHRONOUS — a textarea inside the visible viewport +
      execCommand('copy'), executed in the original click call stack
      before any await (copyText is deliberately NOT an async
      function: the legacy attempt completes before it returns).
   2) navigator.clipboard.writeText — only if the legacy path failed.
   3) If both fail, SELECT the value where it is displayed so the
      user can long-press → Copy; the caller toasts "Press and hold
      the text to copy" — a copy that did not happen is never
      reported as success.
   Resolves true (copied), 'selected' (fallback selection shown),
   or false (nothing could be done). */
function copyText(text, srcEl) {
  let legacyOk = false;
  try {
    const ta = document.createElement('textarea');
    ta.value = String(text);
    ta.setAttribute('readonly', '');
    /* font-size >= 16px stops the iOS/WebView zoom-on-focus; the box
       sits inside the visible viewport — an invisible/off-screen
       textarea is exactly what some WebViews refuse to copy from. */
    ta.style.cssText = 'position:fixed;top:8px;left:8px;width:40px;height:40px;' +
      'font-size:16px;opacity:.01;padding:0;border:0;z-index:9999';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { ta.setSelectionRange(0, ta.value.length); } catch (e) {}
    legacyOk = !!document.execCommand('copy');
    ta.remove();
  } catch (e) { legacyOk = false; }
  if (legacyOk) return Promise.resolve(true);
  const fallback = () => (selectValueText(text, srcEl) ? 'selected' : false);
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return navigator.clipboard.writeText(String(text))
      .then(() => true)
      .catch(() => fallback());
  }
  return Promise.resolve(fallback());
}
/* Select the on-screen text of the element displaying the value
   (srcEl when the caller knows it; else the first .devid-row / .devid
   / #inv-url whose text — or digits, for grouped numbers — matches)
   so the user can long-press it to copy by hand. */
function selectValueText(text, srcEl) {
  let target = srcEl || null;
  if (!target) {
    const digits = String(text).replace(/\D/g, '');
    const cands = document.querySelectorAll('.devid-row, .devid, #inv-url');
    for (const c of cands) {
      const ct = c.textContent || '';
      if (ct.includes(String(text)) ||
          (digits.length >= 6 && ct.replace(/\D/g, '').includes(digits))) {
        target = c; break;
      }
    }
  }
  if (!target) return false;
  try {
    const range = document.createRange();
    range.selectNodeContents(target);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    return true;
  } catch (e) { return false; }
}
/* One-call copy for buttons, with an accurate toast per outcome:
   copied → okMsg; selection fallback → "Press and hold…"; total
   failure → failMsg. Never claims success when nothing was copied. */
async function copyWithToast(text, okMsg, srcEl, failMsg = 'Could not copy') {
  const r = await copyText(text, srcEl);
  if (r === true) toast(okMsg);
  else if (r === 'selected') toast('Press and hold the text to copy');
  else toast(failMsg);
  return r;
}
/* True when running inside the Android shell (Phase 2): the FCNative
   bridge is injected by ShellActivity. Downloads and external links
   must go through native there — a blob: anchor click is silently
   swallowed by the WebView. This file's downloadBlob is the ONLY
   download implementation (Addition 2, 2026-12-02 20:25: the shell
   no longer injects a competing override — in v3.1.1 the phone ran
   the shell's single-giant-string version while QA tested this one,
   and downloads silently vanished on the real device). */
FC.inShell = function () {
  return !!(window.FCNative &&
    (typeof window.FCNative.saveBegin === 'function' ||
     typeof window.FCNative.saveBase64 === 'function'));
};
/* Chunked bridge transfer (Addition 2): the base64 is split into
   ~256 KB chunks — saveBegin(id, name, mime, totalChunks), then
   saveChunk(id, idx, chunk) in order, then saveFinish(id). Native
   appends the chunks to a temp file and only claims success after
   the bytes are verified inside MediaStore Downloads. Payloads
   under 200 KB keep the single-shot saveBase64 call. Any exception
   mid-transfer aborts natively, which toasts the failure — a save
   is never faked. */
const FC_DL_CHUNK_CHARS = 256 * 1024;
const FC_DL_SINGLE_MAX = 200 * 1024;
let fcDlSeq = 0;
function fcNativeSave(blob, filename) {
  const name = String(filename || 'download');
  const mime = (blob && blob.type) || 'application/octet-stream';
  const reader = new FileReader();
  reader.onload = () => {
    let id = null;
    try {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      const b64 = comma >= 0 ? res.substring(comma + 1) : res;
      const N = window.FCNative;
      if (typeof N.saveBegin === 'function' && blob.size >= FC_DL_SINGLE_MAX) {
        id = 'dl' + Date.now().toString(36) + '-' + (++fcDlSeq);
        const total = Math.ceil(b64.length / FC_DL_CHUNK_CHARS);
        N.saveBegin(id, name, mime, total);
        for (let i = 0; i < total; i++) {
          N.saveChunk(id, i, b64.slice(i * FC_DL_CHUNK_CHARS, (i + 1) * FC_DL_CHUNK_CHARS));
        }
        N.saveFinish(id);
      } else {
        N.saveBase64(name, mime, b64);
      }
    } catch (e) {
      if (id && window.FCNative && typeof window.FCNative.saveAbort === 'function') {
        try { window.FCNative.saveAbort(id); } catch (e2) {}
      }
    }
  };
  reader.onerror = () => {};
  reader.readAsDataURL(blob);
}
function downloadBlob(blob, filename) {
  if (FC.inShell()) {
    try { fcNativeSave(blob, filename); return true; }
    catch (e) { /* fall through to the browser path */ }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return true;
}
/* Shell handoff (Phase 2): native surfaces (calls, Listen, Camera,
   Screen) are opened by the shell. The web layer marks them with
   data-shell attributes and calls this; without a shell it explains. */
function shellHandoff(action, payload) {
  if (window.FC_SHELL && typeof window.FC_SHELL.open === 'function') {
    window.FC_SHELL.open(action, payload || {});
    return;
  }
  toast('Opens in the app');
}
if (FC.demo) {
  const b = document.createElement('div');
  b.className = 'demo-badge'; b.textContent = 'DEMO';
  document.addEventListener('DOMContentLoaded', () => document.body.appendChild(b));
}
