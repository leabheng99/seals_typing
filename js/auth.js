/* ==========================================================
   Login gate
   NOTE: this is a client-side gate for a static app (no server).
   It keeps casual users out but is not real security — anyone can
   read the page source. Only a SHA-256 hash of the password is stored.
   ========================================================== */
(function () {
  'use strict';

  const USERNAME = 'seals';
  const PASSWORD_SHA256 = '4d603ef6ba2651214917c9c0cffd40209741bc00bd823f494b19b0cca68059b8'; // sha256("seals@123")
  const AUTH_KEY = 'ktt_auth';
  const MAX_TRIES = 5;
  const LOCK_MS = 30000;

  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const t = key => {
    let lang = 'km';
    try { lang = (JSON.parse(localStorage.getItem('ktt_settings')) || {}).lang === 'en' ? 'en' : 'km'; } catch (e) { /* default */ }
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  };

  const num = n => {
    let lang = 'km';
    try { lang = (JSON.parse(localStorage.getItem('ktt_settings')) || {}).lang === 'en' ? 'en' : 'km'; } catch (e) { /* default */ }
    return lang === 'km' ? String(n).replace(/[0-9]/g, d => '០១២៣៤៥៦៧៨៩'[d]) : String(n);
  };

  /* ---------- SHA-256 (Web Crypto, with a small fallback for old browsers) ---------- */
  async function sha256(text) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return sha256Fallback(text);
  }
  function sha256Fallback(ascii) {
    const rr = (v, n) => (v >>> n) | (v << (32 - n));
    const K = [], H = [];
    let prime = 2;
    const isPrime = n => { for (let f = 2; f * f <= n; f++) if (n % f === 0) return false; return true; };
    while (K.length < 64) {
      if (isPrime(prime)) {
        if (H.length < 8) H.push((Math.pow(prime, 1 / 2) * 4294967296) | 0);
        K.push((Math.pow(prime, 1 / 3) * 4294967296) | 0);
      }
      prime++;
    }
    const bytes = unescape(encodeURIComponent(ascii));
    const words = [];
    const bitLen = bytes.length * 8;
    let msg = bytes + '\x80';
    while (msg.length % 64 - 56) msg += '\x00';
    for (let i = 0; i < msg.length; i++) words[i >> 2] |= msg.charCodeAt(i) << ((3 - i) % 4) * 8;
    words[words.length] = (bitLen / 4294967296) | 0;
    words[words.length] = bitLen | 0;
    const hash = H.slice(0);
    for (let j = 0; j < words.length; j += 16) {
      const w = words.slice(j, j + 16);
      const old = hash.slice(0);
      for (let i = 0; i < 64; i++) {
        if (i >= 16) {
          const w15 = w[i - 15], w2 = w[i - 2];
          w[i] = (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0;
        }
        const [a, b, c, d, e, f, g, h] = hash;
        const t1 = h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i];
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c));
        hash.unshift((t1 + t2) | 0);
        hash[4] = (hash[4] + t1) | 0;
        hash.pop();
      }
      for (let i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
    }
    return hash.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }

  /* ---------- Session ---------- */
  const store = {
    set(remember) {
      try { (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, '1'); } catch (e) { /* storage unavailable */ }
    },
    clear() {
      try { localStorage.removeItem(AUTH_KEY); sessionStorage.removeItem(AUTH_KEY); } catch (e) { /* ignore */ }
    }
  };

  function unlock() {
    root.classList.add('authed');
    $('#loginError').classList.add('d-none');
    $('#loginForm').reset();
    // Layout was hidden — let the app re-measure (hands fit, text scroll) and take focus.
    window.dispatchEvent(new Event('resize'));
    document.dispatchEvent(new CustomEvent('ktt:login'));
  }
  function lock() {
    store.clear();
    document.dispatchEvent(new CustomEvent('ktt:logout'));
    root.classList.remove('authed');
    setTimeout(() => $('#loginUser').focus(), 50);
  }

  /* ---------- Form ---------- */
  let fails = 0, lockedUntil = 0, lockTimer = null;

  function showError(msg) {
    const el = $('#loginError');
    el.classList.remove('info');
    $('#loginError i').className = 'fa-solid fa-circle-exclamation';
    $('#loginErrorText').textContent = msg;
    el.classList.remove('d-none');
    const card = $('.login-card');
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  }

  function startLockCountdown() {
    const btn = $('#loginSubmit');
    btn.disabled = true;
    clearInterval(lockTimer);
    const tick = () => {
      const left = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(lockTimer);
        btn.disabled = false;
        fails = 0;
        $('#loginError').classList.add('d-none');
        return;
      }
      showErrorQuiet(t('loginLocked').replace('{s}', num(left)));
    };
    tick();
    lockTimer = setInterval(tick, 1000);
  }
  function showErrorQuiet(msg) {
    $('#loginErrorText').textContent = msg;
    $('#loginError').classList.remove('d-none');
  }

  /* ---------- Loading: button spinner + full-screen loading after success ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setBusy(on) {
    const btn = $('#loginSubmit');
    btn.classList.toggle('is-busy', on);
    btn.disabled = on;
    $('#loginUser').disabled = on;
    $('#loginPass').disabled = on;
  }
  async function playLoading() {
    const el = $('#appLoading'), step = $('#alStep'), bar = $('#alBar');
    const k = reduceMotion() ? 0.35 : 1;
    root.classList.add('app-is-loading');
    bar.style.width = '0%';
    el.classList.add('show');
    step.textContent = t('loadStep1'); bar.style.width = '35%';
    await wait(450 * k);
    step.textContent = t('loadStep2'); bar.style.width = '75%';
    unlock();                       // render the app underneath while the loader covers it
    await wait(550 * k);
    step.textContent = t('loadStep3'); bar.style.width = '100%';
    el.classList.add('done');
    await wait(450 * k);
    el.classList.add('hide');       // fade out
    await wait(400);
    el.classList.remove('show', 'done', 'hide');
    root.classList.remove('app-is-loading');
    document.dispatchEvent(new CustomEvent('ktt:ready'));
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (Date.now() < lockedUntil) return;
    const user = $('#loginUser').value.trim().toLowerCase();
    const pass = $('#loginPass').value;
    if (!user || !pass) { showError(t('loginEmpty')); return; }

    setBusy(true);
    // short minimum so the "signing in..." state is visible and the check doesn't flash
    const [hash] = await Promise.all([sha256(pass), wait(reduceMotion() ? 150 : 650)]);
    const ok = user === USERNAME && hash === PASSWORD_SHA256;

    if (ok) {
      fails = 0;
      store.set($('#loginRemember').checked);
      await playLoading();
      setBusy(false);
      return;
    }
    setBusy(false);
    fails++;
    $('#loginPass').value = '';
    $('#loginPass').focus();
    if (fails >= MAX_TRIES) {
      lockedUntil = Date.now() + LOCK_MS;
      startLockCountdown();
    } else {
      showError(t('loginWrong').replace('{n}', num(MAX_TRIES - fails)));
    }
  }

  function init() {
    $('#loginForm').addEventListener('submit', onSubmit);
    $('#loginTogglePass').addEventListener('click', () => {
      const inp = $('#loginPass');
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      $('#loginTogglePass i').className = 'fa-regular ' + (show ? 'fa-eye-slash' : 'fa-eye');
      inp.focus();
    });
    $('#loginLang').addEventListener('click', () => $('#langToggle').click());
    // No server to reset passwords: tell the student who to ask.
    $('#loginForgot').addEventListener('click', e => {
      e.preventDefault();
      const el = $('#loginError');
      el.classList.add('info');
      $('#loginError i').className = 'fa-solid fa-circle-info';
      $('#loginErrorText').textContent = t('forgotInfo');
      el.classList.remove('d-none');
    });
    $('#btnLogout').addEventListener('click', async () => {
      const ok = window.kttConfirm
        ? await window.kttConfirm({
            title: t('logoutTitle'), text: t('logoutConfirm'), ok: t('logout'), cancel: t('cancel'),
            icon: 'fa-right-from-bracket', tone: 'danger',
            who: { name: (window.kttStudentLabel && window.kttStudentLabel()) || 'SEALS', sub: t('schoolName') }
          })
        : confirm(t('logoutConfirm'));
      if (!ok) return;
      lock();
      // friendly confirmation on the login screen
      const el = $('#loginError');
      el.classList.add('info');
      $('#loginError i').className = 'fa-solid fa-circle-check';
      $('#loginErrorText').textContent = t('signedOut');
      el.classList.remove('d-none');
    });
    if (!root.classList.contains('authed')) setTimeout(() => $('#loginUser').focus(), 100);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // Exposed for testing only.
  window.__ktt_sha256Fallback = sha256Fallback;
})();
