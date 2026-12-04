/* ==========================================================
   Khmer Typing Tutor — application logic
   ========================================================== */
(function () {
  'use strict';

  /* ---------------- Helpers ---------------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  const settings = Object.assign(
    { lang: 'km', textScale: 1, builtin: false, stopOnError: false, sound: false, showKeyboard: true, showHands: true, repeat: false, duration: 180, student: '', lastLesson: 'b1' },
    store.get('ktt_settings', {})
  );
  const saveSettings = () => store.set('ktt_settings', settings);
  let history = store.get('ktt_history', []);
  if (!Array.isArray(history)) history = [];
  const saveHistory = () => store.set('ktt_history', history);

  let lang = settings.lang === 'en' ? 'en' : 'km';
  const t = key => (I18N[lang] && I18N[lang][key] != null ? I18N[lang][key] : (I18N.en[key] != null ? I18N.en[key] : key));
  const KH_DIGITS = '០១២៣៤៥៦៧៨៩';
  const num = n => (lang === 'km' ? String(n).replace(/[0-9]/g, d => KH_DIGITS[d]) : String(n));
  function fmtTime(ms, ceil) {
    const total = Math.max(0, ceil ? Math.ceil(ms / 1000) : Math.floor(ms / 1000));
    const m = Math.floor(total / 60), s = total % 60;
    return num(String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'));
  }
  const levelOf = id => LEVELS.find(l => l.id === id) || LEVELS[0];
  /* Typing language (what students type) is separate from the UI language. */
  const typingLang = () => (settings.typingLang === 'en' ? 'en' : 'km');
  const KEYS = () => LAYOUTS[typingLang()].keys;
  const lessonsFor = (tl = typingLang()) => (tl === 'en' ? EN_LESSONS : LESSONS);
  const ALL_LESSONS = LESSONS.concat(EN_LESSONS);
  const lessonOf = id => ALL_LESSONS.find(l => l.id === id);
  const lessonLang = l => (EN_LESSONS.includes(l) ? 'en' : 'km');
  const studentKey = () => (settings.student || '').trim();
  const studentLabel = s => (s ? s : t('guest'));
  const starsHtml = n => [1, 2, 3].map(i => `<i class="${i <= n ? 'fa-solid' : 'fa-regular'} fa-star"></i>`).join('');
  function fingerName(id) {
    const f = FINGERS[id];
    if (!f) return '';
    if (lang === 'km') return `${f.km} (${f.hand === 'L' ? t('leftHand') : t('rightHand')})`;
    return `${f.hand === 'L' ? 'Left' : 'Right'} ${f.en}`;
  }
  function truncateClusters(text, n) {
    const cl = segmentKhmer(text);
    let out = '';
    for (const c of cl) { if (out.length >= n) return out + '…'; out += text.slice(c.start, c.end); }
    return out;
  }

  /* ---------------- State ---------------- */
  const S = {
    lesson: null, text: '', clusters: [], charCluster: [], pos: 0,
    status: 'idle', // idle | running | paused | finished
    correct: 0, incorrect: 0, clusterErr: new Set(), currentErr: false, lastWrong: null,
    typed: [], wrongAt: new Set(), // Backspace mode: what was typed at each position, and which are wrong
    accMs: 0, resumeAt: 0, durationMs: 180000, samples: [], nextSample: 1, errSec: 0, missed: {}
  };
  const keyEls = {};
  let currentView = 'practice';
  let resultChart = null, progressChart = null;
  const cap = $('#typeCapture');

  /* ---------------- Sound ---------------- */
  let actx = null;
  function sound(type) {
    if (!settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain(), now = actx.currentTime;
      const ok = type === 'ok';
      o.type = ok ? 'sine' : 'square';
      o.frequency.value = ok ? 880 : 170;
      g.gain.setValueAtTime(ok ? 0.035 : 0.05, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (ok ? 0.06 : 0.16));
      o.connect(g).connect(actx.destination);
      o.start(now); o.stop(now + 0.18);
    } catch (e) { /* audio unavailable */ }
  }

  /* ================================================================
     Keyboard & hands rendering
     ================================================================ */
  function buildKeyboard() {
    const kb = $('#keyboard');
    kb.innerHTML = '';
    KEY_ROWS.forEach(row => {
      const r = document.createElement('div');
      r.className = 'kb-row';
      row.forEach(([code, w]) => {
        const k = document.createElement('div');
        k.className = 'key';
        k.style.flex = `${w} ${w} 0`;
        k.dataset.code = code;
        const f = FINGER_OF[code];
        if (f) k.style.setProperty('--fc', FINGERS[f].color);
        const m = KEYS()[code];
        if (m && typingLang() === 'en') {
          // English: letters show as capitals like a real keyboard; symbols show both levels.
          const letter = /^[a-z]$/.test(m.n);
          k.innerHTML =
            `<span class="k-shift">${letter ? '' : esc(m.s)}</span>` +
            `<span class="k-main k-en">${esc(letter ? m.s : m.n)}</span>`;
        } else if (m) {
          k.innerHTML =
            `<span class="k-shift">${m.s ? esc(dispChar(m.s)) : ''}</span>` +
            `<span class="k-main">${esc(dispChar(m.n))}</span>` +
            `<span class="k-latin">${esc(m.l.toUpperCase())}</span>` +
            (m.g ? `<span class="k-alt">${esc(m.g)}</span>` : '');
        } else {
          const label = code === 'Space' ? (lang === 'km' ? `${t('space')} · Space` : 'Space') : SPECIAL_LABELS[code] || '';
          k.innerHTML = `<span class="k-label">${esc(label)}</span>`;
          if (!/Shift|Space|AltRight/.test(code)) k.classList.add('mod-plain');
        }
        if (code === 'KeyF' || code === 'KeyJ') k.classList.add('bump');
        keyEls[code] = k;
        r.appendChild(k);
      });
      kb.appendChild(r);
    });
  }

  function buildHands() {
    $('#handL').innerHTML = Hands.render('L');
    $('#handR').innerHTML = Hands.render('R');
  }

  function renderLegend() {
    const ids = ['LP', 'LR', 'LM', 'LI', 'RI', 'RM', 'RR', 'RP'];
    $('#fingerLegend').innerHTML =
      `<strong class="me-1">${t('fingerGuide')}:</strong>` +
      ids.map(id => `<span style="--fc:${FINGERS[id].color}"><i></i>${esc(fingerName(id))}</span>`).join('') +
      `<span style="--fc:${FINGERS.LT.color}"><i></i>${esc(t('thumbs'))}</span>`;
  }

  function flashKey(code, cls) {
    const k = keyEls[code];
    if (!k) return;
    k.classList.add(cls);
    setTimeout(() => k.classList.remove(cls), cls === 'pressed' ? 120 : 260);
  }

  /* ================================================================
     Lesson text rendering
     ================================================================ */
  function makeClusterSpans(clusters) {
    const frag = document.createDocumentFragment();
    clusters.forEach(c => {
      const ci = S.clusters.length;
      const sp = document.createElement('span');
      sp.textContent = S.text.slice(c.start, c.end);
      c.el = sp;
      S.clusters.push(c);
      for (let k = c.start; k < c.end; k++) S.charCluster[k] = ci;
      frag.appendChild(sp);
    });
    return frag;
  }

  function renderText() {
    const box = $('#lessonText');
    box.innerHTML = '';
    S.clusters = [];
    S.charCluster = [];
    box.appendChild(makeClusterSpans(segmentKhmer(S.text)));
    S.word = [-1, -1];
    S.clusters.forEach((_, ci) => paintCluster(ci));
    updateWord();
    box.scrollTop = 0;
  }

  /* Highlight the whole word being typed (clusters between spaces) so it is easy to follow.
     Long Khmer phrases without spaces are skipped so the highlight never covers a whole sentence. */
  function wordRangeAt(pos) {
    const ci = S.charCluster[pos];
    if (ci == null || S.clusters[ci].space) return [-1, -1];
    let a = ci, b = ci;
    while (a > 0 && !S.clusters[a - 1].space) a--;
    while (b < S.clusters.length - 1 && !S.clusters[b + 1].space) b++;
    return b - a <= 14 ? [a, b] : [-1, -1];
  }
  function updateWord() {
    const old = S.word || [-1, -1];
    const nw = S.pos >= S.text.length ? [-1, -1] : wordRangeAt(S.pos);
    if (nw[0] === old[0] && nw[1] === old[1]) return;
    S.word = nw;
    for (let i = old[0]; i >= 0 && i <= old[1]; i++) paintCluster(i);
    for (let i = nw[0]; i >= 0 && i <= nw[1]; i++) paintCluster(i);
  }

  function appendRepeat() {
    const add = ' ' + S.lesson.text;
    const base = S.text.length;
    S.text += add;
    const startCi = S.clusters.length;
    $('#lessonText').appendChild(makeClusterSpans(segmentKhmer(add, base)));
    for (let ci = startCi; ci < S.clusters.length; ci++) paintCluster(ci);
  }

  function paintCluster(ci) {
    const c = S.clusters[ci];
    if (!c) return;
    let cls = 'cl' + (c.space ? ' sp' : '');
    let wrong = false;
    for (let k = c.start; k < Math.min(c.end, S.pos); k++) if (S.wrongAt.has(k)) { wrong = true; break; }
    if (c.end <= S.pos) cls += (settings.stopOnError ? S.clusterErr.has(ci) : wrong) ? ' done-err' : ' done';
    else if (c.start <= S.pos) {
      cls += ' current';
      if (S.currentErr || wrong) cls += ' error';
      else if (S.clusterErr.has(ci)) cls += ' had-err';
    }
    if (S.word && ci >= S.word[0] && ci <= S.word[1]) cls += ' in-word';
    c.el.className = cls;
  }

  function scrollCurrent() {
    updateWord();
    const c = S.clusters[S.charCluster[S.pos]];
    if (!c) return;
    const box = $('#lessonText');
    const top = c.el.offsetTop;
    const lineH = c.el.offsetHeight || 40;
    if (top < box.scrollTop || top + lineH > box.scrollTop + box.clientHeight) {
      box.scrollTop = Math.max(0, top - lineH);
    }
  }

  function updateInputDisplay() {
    const line = $('#typedLine');
    line.innerHTML = '';
    if (S.pos === 0 && !S.lastWrong) {
      if (document.activeElement === cap) {
        const ph = document.createElement('span'); ph.className = 't-ph';
        const e0 = S.text ? findKey(S.text, 0, typingLang()) : null;
        if (e0 && S.status === 'idle') {
          const key = (e0.mod === 's' ? 'Shift + ' : e0.mod === 'g' ? 'AltGr + ' : '') +
            (e0.code === 'Space' ? 'Space' : KEYS()[e0.code].l.toUpperCase());
          ph.innerHTML = esc(t('typeToStart')).replace('{k}',
            `<span class="ph-key">${esc(e0.code === 'Space' ? '␣' : dispChar(e0.str))}<small>${esc(key)}</small></span>`);
        } else ph.textContent = t('startTyping');
        line.appendChild(ph);
      }
    } else {
      let s = Math.max(0, S.pos - 70);
      const ci = S.charCluster[s];
      if (ci != null) s = S.clusters[ci].start;
      // Group consecutive correct / wrong characters into spans.
      let k = s;
      while (k < S.pos) {
        const bad = S.wrongAt.has(k);
        let j = k;
        while (j < S.pos && S.wrongAt.has(j) === bad) j++;
        const sp = document.createElement('span');
        sp.className = bad ? 't-bad' : 't-ok';
        sp.textContent = bad
          ? S.typed.slice(k, j).map(ch => (isSpaceChar(ch) ? '␣' : ch)).join('')
          : S.text.slice(k, j);
        line.appendChild(sp);
        k = j;
      }
      if (S.lastWrong) {
        const bad = document.createElement('span'); bad.className = 't-bad';
        bad.textContent = S.lastWrong === ' ' || S.lastWrong === '​' ? '␣' : dispChar(S.lastWrong);
        line.appendChild(bad);
      }
    }
    const caret = document.createElement('span'); caret.className = 'caret';
    line.appendChild(caret);
    line.scrollLeft = line.scrollWidth;
  }

  /* ================================================================
     Guidance: next key, finger, hands
     ================================================================ */
  function clearGuide() {
    $$('.key.target, .key.target-mod').forEach(k => k.classList.remove('target', 'target-mod'));
    $$('.finger.active, .finger.mod').forEach(f => f.classList.remove('active', 'mod'));
    $$('.tip.show').forEach(el => el.classList.remove('show', 'small-txt'));
  }
  function lightFinger(id, isMod, label) {
    const f = $(`.finger[data-finger="${id}"]`);
    if (f) f.classList.add(isMod ? 'mod' : 'active');
    const tip = $(`.tip[data-tip="${id}"]`);
    if (tip) {
      tip.querySelector('text').textContent = label;
      tip.classList.add('show');
      tip.classList.toggle('small-txt', label.length > 2);
    }
  }

  function updateGuide() {
    clearGuide();
    const panel = $('#guidePanel');
    if (!S.text || S.status === 'finished' || (S.pos >= S.text.length && !S.wrongAt.size)) {
      panel.innerHTML = `<div class="gp-done"><i class="fa-solid fa-trophy"></i></div><div class="fw-bold">${esc(t('done'))}</div>`;
      return;
    }
    // Wrong characters are waiting: guide the student to Backspace.
    if (S.wrongAt.size) {
      const toDelete = S.pos - Math.min(...S.wrongAt);
      keyEls.Backspace && keyEls.Backspace.classList.add('target');
      lightFinger('RP', false, '⌫');
      panel.innerHTML = `
        <div class="gp-title text-danger">${esc(t('fixError'))}</div>
        <div class="gp-keys"><span class="kcap" style="--fc:${FINGERS.RP.color}"><b>⌫</b><small>Backspace</small></span>
          <span class="badge rounded-pill text-bg-danger fs-6">×${num(toDelete)}</span></div>
        <div class="gp-finger"><span><span class="dot" style="--fc:${FINGERS.RP.color}"></span>${esc(t('press'))} <b>${esc(fingerName('RP'))}</b></span>
          <span class="sub">${esc(t('pressBackspace'))}</span></div>`;
      return;
    }
    const e = findKey(S.text, S.pos, typingLang());
    const ci = S.charCluster[S.pos];
    const c = S.clusters[ci];
    const curEnd = S.pos + (e ? e.str.length : 1);
    let chips = '';
    for (let k = c.start; k < c.end; k++) {
      const st = k < S.pos ? 'done' : k < curEnd ? 'cur' : '';
      chips += `<span class="gp-chip ${st}">${esc(S.text[k] === ' ' ? '␣' : dispChar(S.text[k]))}</span>`;
    }
    let html = `<div class="gp-title">${esc(t('nextKey'))}</div><div class="gp-chips">${chips}</div>`;

    if (!e) {
      panel.innerHTML = html + `<div class="small text-muted">${esc(t('notOnLayout'))}</div>`;
      return;
    }
    const fid = FINGER_OF[e.code];
    const fc = FINGERS[fid].color;
    keyEls[e.code] && keyEls[e.code].classList.add('target');
    const mainLabel = e.code === 'Space' ? '␣' : dispChar(e.str);
    lightFinger(fid, false, mainLabel);

    let modCode = null, modName = '';
    if (e.mod === 's') { modCode = FINGERS[fid].hand === 'L' ? 'ShiftRight' : 'ShiftLeft'; modName = 'Shift'; }
    else if (e.mod === 'g') { modCode = 'AltRight'; modName = 'AltGr'; }

    const latin = e.code === 'Space' ? 'Space' : (KEYS()[e.code] ? KEYS()[e.code].l.toUpperCase() : '');
    let keysHtml = '';
    let modLine = '';
    if (modCode) {
      const mfid = FINGER_OF[modCode];
      keyEls[modCode] && keyEls[modCode].classList.add('target-mod');
      if (mfid !== fid) lightFinger(mfid, true, modName === 'Shift' ? '⇧' : 'Alt');
      keysHtml += `<span class="kcap mod" style="--fc:${FINGERS[mfid].color}">${modName}</span><span>+</span>`;
      modLine = `<span class="sub"><span class="dot" style="--fc:${FINGERS[mfid].color}"></span>${esc(t(modName === 'Shift' ? 'holdShift' : 'holdAltGr'))} ${esc(fingerName(mfid))}</span>`;
    }
    keysHtml += `<span class="kcap" style="--fc:${fc}"><b>${esc(e.code === 'Space' ? '␣' : dispChar(e.str))}</b><small>${esc(latin)}</small></span>`;

    html += `<div class="gp-keys">${keysHtml}</div>
      <div class="gp-finger"><span><span class="dot" style="--fc:${fc}"></span>${esc(t('press'))} <b>${esc(fingerName(fid))}</b></span>${modLine}</div>`;
    panel.innerHTML = html;
  }

  /* ================================================================
     Stats & timer
     ================================================================ */
  const elapsedMs = () => Math.min(S.durationMs, S.accMs + (S.status === 'running' ? performance.now() - S.resumeAt : 0));
  function metrics() {
    const ms = elapsedMs();
    // While typing, wait 1s before showing speed to avoid wild spikes.
    // Speed counts characters that are correct in the text right now (deleted/wrong ones don't count).
    const net = S.pos - S.wrongAt.size;
    const cpm = ms > 0 && (ms >= 1000 || S.status === 'finished') ? net / (ms / 60000) : 0;
    const tot = S.correct + S.incorrect;
    return { ms, cpm, wpm: cpm / 5, acc: tot ? (S.correct / tot) * 100 : 100, tot };
  }
  function updateStats() {
    const m = metrics();
    $('#stWpm').textContent = num(Math.round(m.wpm));
    $('#stCpm').textContent = num(Math.round(m.cpm));
    const acc = Math.round(m.acc);
    $('#stAcc').textContent = num(acc);
    const accBar = $('#stAccBar');
    accBar.style.width = acc + '%';
    accBar.style.background = acc >= 90 ? '#16a34a' : acc >= 75 ? '#f59e0b' : '#dc2626';
    $('#stCorrect').textContent = num(S.correct);
    $('#stIncorrect').textContent = num(S.incorrect);
    $('#stTotal').textContent = num(m.tot);
    $('#stTotalSub').textContent = `${t('ofLesson')} ${num(S.lesson ? S.lesson.text.length : 0)} ${t('chars')}`;
    const pct = S.text.length ? Math.floor((S.pos / S.text.length) * 100) : 0;
    $('#lessonProgress').style.width = pct + '%';
    $('#lessonProgressTxt').textContent = num(pct) + '%';
  }
  function updateTimer() {
    const rem = Math.max(0, S.durationMs - elapsedMs());
    $('#stTime').textContent = fmtTime(rem, true);
    $('#stTimeBar').style.width = (S.durationMs ? (rem / S.durationMs) * 100 : 0) + '%';
    $('#timerCard').classList.toggle('warn', S.status === 'running' && rem <= 10000);
  }
  function pushSample(sec) {
    const cpm = sec > 0 ? (S.pos - S.wrongAt.size) / (sec / 60) : 0;
    S.samples.push({ t: sec, wpm: +(cpm / 5).toFixed(1), cpm: Math.round(cpm), errors: S.errSec });
    S.errSec = 0;
  }

  // Timer is driven by the high-resolution clock, not by counting intervals,
  // so it stays accurate even if the browser throttles the interval.
  setInterval(() => {
    if (S.status !== 'running') return;
    const el = S.accMs + (performance.now() - S.resumeAt);
    while (S.nextSample * 1000 <= el && S.nextSample * 1000 <= S.durationMs) { pushSample(S.nextSample); S.nextSample++; }
    if (el >= S.durationMs) { finish('timeup'); return; }
    updateTimer();
    updateStats();
  }, 100);

  /* ================================================================
     Test lifecycle
     ================================================================ */
  function resetTest() {
    S.text = S.lesson.text;
    S.pos = 0; S.status = 'idle';
    S.correct = 0; S.incorrect = 0; S.clusterErr = new Set(); S.currentErr = false; S.lastWrong = null;
    S.typed = []; S.wrongAt = new Set();
    S.accMs = 0; S.resumeAt = 0; S.samples = []; S.nextSample = 1; S.errSec = 0; S.missed = {};
    S.durationMs = Math.round(settings.duration * 1000);
    renderText();
    updateInputDisplay(); updateGuide(); updateStats(); updateTimer(); updateButtons();
    $('#latinWarn').classList.add('d-none');
    $('#typeHint').classList.toggle('d-none', document.activeElement === cap);
  }
  function startTest() {
    if (S.status !== 'idle') return;
    S.status = 'running';
    S.resumeAt = performance.now();
    updateButtons();
    focusInput();
  }
  function pauseTest() {
    if (S.status !== 'running') return;
    S.accMs += performance.now() - S.resumeAt;
    S.status = 'paused';
    updateButtons(); updateTimer();
  }
  function resumeTest() {
    if (S.status !== 'paused') return;
    S.status = 'running';
    S.resumeAt = performance.now();
    updateButtons();
    focusInput();
  }
  function togglePause() {
    if (S.status === 'running') pauseTest();
    else if (S.status === 'paused') resumeTest();
  }
  function updateButtons() {
    const st = S.status;
    $('#btnStart').classList.toggle('d-none', st !== 'idle');
    $('#btnPause').classList.toggle('d-none', st !== 'running');
    $('#btnResume').classList.toggle('d-none', st !== 'paused');
    $('#btnRestart').disabled = st === 'idle';
    const lock = st === 'running' || st === 'paused';
    $$('#durationGroup button').forEach(b => (b.disabled = lock));
    $('#customMin').disabled = lock; $('#customApply').disabled = lock;
    $('#pauseOverlay').classList.toggle('d-none', st !== 'paused');
    const chip = $('#statusChip');
    if (chip) {
      const map = { idle: ['statusIdle', 'fa-circle-play'], running: ['statusRunning', 'fa-keyboard'], paused: ['statusPaused', 'fa-pause'], finished: ['statusFinished', 'fa-flag-checkered'] };
      const [key, icon] = map[st];
      chip.className = 'status-chip st-' + st;
      chip.innerHTML = `<i class="fa-solid ${icon}"></i>${esc(t(key))}`;
    }
    $('#typeDone').classList.toggle('d-none', st !== 'finished');
    $('#typeArea').classList.toggle('is-done', st === 'finished');
  }
  function nextLesson() {
    const list = lessonsFor();
    const i = list.findIndex(l => l.id === S.lesson.id);
    loadLesson(list[(i + 1) % list.length].id);
    setTimeout(focusInput, 350);
  }
  function focusInput() { try { cap.focus({ preventScroll: true }); } catch (e) { cap.focus(); } }

  /* ---------------- Core: process one typed character ---------------- */
  const isSpaceChar = ch => ch === ' ' || ch === '​' || ch === ' ';
  let latinTimer = null;
  function warnLatin(key) {
    const w = $('#latinWarn');
    $('#latinWarnText').textContent = t(key);
    w.classList.remove('d-none');
    clearTimeout(latinTimer);
    latinTimer = setTimeout(() => w.classList.add('d-none'), 7000);
  }

  function handleChar(ch) {
    if (S.status === 'finished' || S.status === 'paused') return;
    if (ch === '\n' || ch === '\r' || ch === '\t') return;
    const target = S.text[S.pos];
    if (target === undefined) return;

    // Wrong OS keyboard language: Latin typed for a Khmer lesson, or Khmer typed for an English lesson.
    const isKh = c => /[ក-៿᧠-᧿]/.test(c);
    if (/[A-Za-z0-9]/.test(ch) && isKh(target)) { warnLatin('latinWarn'); return; }
    if (isKh(ch) && !isKh(target)) { warnLatin('khmerWarn'); return; }
    if (S.status === 'idle') startTest();

    const ok = ch === target || (target === ' ' && isSpaceChar(ch));
    const oldCi = S.charCluster[S.pos];
    const strict = settings.stopOnError;
    if (ok) {
      S.correct++;
      S.currentErr = false; S.lastWrong = null;
      sound('ok');
    } else {
      S.incorrect++; S.errSec++;
      S.clusterErr.add(oldCi);
      S.missed[target] = (S.missed[target] || 0) + 1;
      if (strict) { S.currentErr = true; S.lastWrong = ch; }
      else S.wrongAt.add(S.pos);
      sound('err');
      const area = $('#typeArea');
      area.classList.remove('shake'); void area.offsetWidth; area.classList.add('shake');
    }
    // Strict mode: only a correct key advances. Backspace mode: every key advances.
    if (ok || !strict) { S.typed[S.pos] = ch; S.pos++; }

    const cleanEnd = S.pos >= S.text.length && !S.wrongAt.size;
    if (cleanEnd && settings.repeat && S.status === 'running') appendRepeat();

    paintCluster(oldCi);
    const newCi = S.charCluster[S.pos];
    if (newCi !== oldCi) paintCluster(newCi);
    if (!ok) { // re-trigger shake on the same cluster
      const el = S.clusters[oldCi].el;
      el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    }
    updateInputDisplay(); updateGuide(); updateStats(); scrollCurrent();
    // The lesson is complete only when the end is reached with no wrong characters left.
    if (S.pos >= S.text.length && !S.wrongAt.size) finish('complete');
  }

  /* ---------------- Backspace: delete the last typed character ---------------- */
  function handleBackspace() {
    if (S.status !== 'running') return;
    if (settings.stopOnError) {
      if (!S.lastWrong) return;
      S.lastWrong = null; S.currentErr = false;
      paintCluster(S.charCluster[S.pos]);
    } else {
      if (S.pos === 0) return;
      const oldCi = S.charCluster[S.pos];
      S.pos--;
      S.wrongAt.delete(S.pos);
      S.typed.length = S.pos;
      const newCi = S.charCluster[S.pos];
      paintCluster(newCi);
      if (oldCi !== newCi) paintCluster(oldCi);
    }
    updateInputDisplay(); updateGuide(); updateStats(); scrollCurrent();
  }

  function calcStars(acc, correct) {
    if (correct < 5) return 0;
    return acc >= 97 ? 3 : acc >= 90 ? 2 : acc >= 75 ? 1 : 0;
  }

  function finish(reason) {
    if (S.status === 'finished' || S.status === 'idle') return;
    if (S.status === 'running') S.accMs += performance.now() - S.resumeAt;
    S.accMs = Math.min(S.accMs, S.durationMs);
    S.status = 'finished';
    const secs = S.accMs / 1000;
    const last = S.samples.length ? S.samples[S.samples.length - 1].t : 0;
    if (secs - last >= 0.2 || !S.samples.length) pushSample(Math.max(0.1, Math.round(secs * 10) / 10));

    const m = metrics();
    const rec = {
      id: Date.now(), date: new Date().toISOString(), student: studentKey(),
      lessonId: S.lesson.id, level: S.lesson.level,
      duration: Math.round(S.durationMs / 1000), time: Math.round(secs),
      wpm: +m.wpm.toFixed(1), cpm: Math.round(m.cpm), acc: +m.acc.toFixed(1),
      correct: S.correct, incorrect: S.incorrect, total: S.text.length,
      progress: Math.round(((S.pos - S.wrongAt.size) / S.text.length) * 100),
      completed: S.pos >= S.text.length && !S.wrongAt.size,
      reason, stars: calcStars(m.acc, S.correct)
    };
    if (S.correct > 0) { history.push(rec); saveHistory(); }

    clearGuide();
    updateButtons(); updateTimer(); updateStats(); updateGuide();
    renderLessonList();
    S.lastRec = rec;
    showResults(rec);
  }

  /* ================================================================
     Results modal
     ================================================================ */
  const resultModal = new bootstrap.Modal($('#resultModal'));

  function showResults(rec) {
    const hero = $('#resultHero');
    const timeup = rec.reason === 'timeup';
    hero.className = 'result-hero' + (timeup ? ' timeup' : '');
    hero.innerHTML = `
      <div class="hero-badge"><img src="assets/logo.png" alt="SEALS" class="hero-logo">
        <span class="hero-icon"><i class="fa-solid ${timeup ? 'fa-hourglass-end' : 'fa-trophy'}"></i></span></div>
      <div class="hero-school">${esc(t('schoolName'))}</div>
      <h3>${esc(t(timeup ? 'timeUp' : 'lessonComplete'))}</h3>
      <div class="hero-lesson">${esc(S.lesson.title[lang])} · ${esc(studentLabel(rec.student))}</div>
      <div class="hero-stars">${starsHtml(rec.stars)}</div>
      <p>${esc(t('msg' + rec.stars))}</p>`;

    const stat = (label, value, unit, icon, color) => `
      <div class="col-6 col-md-4"><div class="r-stat">
        <div class="r-label"><i class="fa-solid ${icon} me-1" style="color:${color}"></i>${esc(label)}</div>
        <div class="r-value">${value}${unit ? `<small>${esc(unit)}</small>` : ''}</div>
      </div></div>`;
    $('#resultStats').innerHTML =
      stat(t('speed'), num(Math.round(rec.wpm)), `${t('wpm')} · ${num(rec.cpm)} ${t('cpm')}`, 'fa-gauge-high', '#1565c0') +
      stat(t('accuracy'), num(Math.round(rec.acc)), '%', 'fa-bullseye', '#0ea5e9') +
      stat(t('correct'), num(rec.correct), '', 'fa-circle-check', '#16a34a') +
      stat(t('mistakes'), num(rec.incorrect), '', 'fa-circle-xmark', '#dc2626') +
      stat(t('completionTime'), fmtTime(rec.time * 1000, false), '', 'fa-stopwatch', '#8b5cf6') +
      stat(t('progressPct'), num(rec.progress), '%', 'fa-flag-checkered', '#f59e0b');

    // Most-missed characters
    const missed = Object.entries(S.missed).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $('#missedList').innerHTML = missed.length
      ? missed.map(([ch, n]) => {
          const e = findKey(ch, 0, typingLang());
          let key = '';
          if (e) key = (e.mod === 's' ? 'Shift + ' : e.mod === 'g' ? 'AltGr + ' : '') + (e.code === 'Space' ? 'Space' : KEYS()[e.code].l.toUpperCase());
          return `<div class="missed-row"><span class="m-char">${esc(ch === ' ' ? '␣' : dispChar(ch))}</span>
            <span class="m-key">${esc(key)}</span><span class="m-count">×${num(n)}</span></div>`;
        }).join('')
      : `<div class="text-success fw-semibold py-3"><i class="fa-solid fa-face-smile me-1"></i>${esc(t('noMistakes'))}</div>`;

    resultModal.show();
    // Draw chart after the modal is visible so the canvas has a size.
    $('#resultModal').addEventListener('shown.bs.modal', drawResultChart, { once: true });
  }

  function drawResultChart() {
    if (resultChart) resultChart.destroy();
    const labels = S.samples.map(s => num(Math.round(s.t)));
    resultChart = new Chart($('#resultChart'), {
      data: {
        labels,
        datasets: [
          { type: 'line', label: t('wpm'), data: S.samples.map(s => s.wpm), borderColor: '#1565c0', backgroundColor: 'rgba(21,101,192,.15)', fill: true, tension: .35, pointRadius: 2, yAxisID: 'y' },
          { type: 'bar', label: t('errors'), data: S.samples.map(s => s.errors), backgroundColor: 'rgba(220,38,38,.55)', borderRadius: 4, yAxisID: 'y1' }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'bottom' } },
        scales: {
          x: { title: { display: true, text: t('seconds') }, grid: { display: false } },
          y: { beginAtZero: true, title: { display: true, text: t('wpm') } },
          y1: { beginAtZero: true, position: 'right', grid: { drawOnChartArea: false }, ticks: { precision: 0 }, title: { display: true, text: t('errors') } }
        }
      }
    });
  }

  /* ================================================================
     Sidebar lesson list & header
     ================================================================ */
  function bestFor(lessonId) {
    const st = studentKey();
    let best = null;
    for (const h of history) {
      if (h.lessonId !== lessonId || h.student !== st) continue;
      if (!best || h.stars > best.stars || (h.stars === best.stars && h.wpm > best.wpm)) best = h;
    }
    return best;
  }

  function renderWelcome() {
    const all = lessonsFor();
    const passed = all.filter(l => { const b = bestFor(l.id); return b && b.stars > 0; }).length;
    $('#welcomeName').textContent = studentLabel(studentKey());
    $('#welcomeBar').style.width = (passed / all.length) * 100 + '%';
    $('#welcomeSub').textContent = `${num(passed)}/${num(all.length)} ${t('passedOf')}`;
  }

  let lessonQuery = '';
  const lessonMatches = l => {
    const q = lessonQuery.trim().toLowerCase();
    return !q || [l.title.km, l.title.en, l.desc.km, l.desc.en, l.text].some(x => x.toLowerCase().includes(q));
  };
  function renderLessonList() {
    renderWelcome();
    const list = $('#lessonList');
    list.innerHTML = '';
    let shown = 0;
    LEVELS.forEach(lv => {
      if (lessonQuery.trim() && !lessonsFor().some(l => l.level === lv.id && lessonMatches(l))) return;
      const lessons = lessonsFor().filter(l => l.level === lv.id);
      const done = lessons.filter(l => { const b = bestFor(l.id); return b && b.stars > 0; }).length;
      const sec = document.createElement('div');
      sec.className = 'level-group';
      sec.style.setProperty('--lc', lv.color);
      sec.innerHTML = `
        <div class="level-head">
          <span class="level-icon"><i class="fa-solid ${lv.icon}"></i></span>
          <div class="flex-grow-1"><div class="level-name">${esc(lv[lang])}</div>
            <div class="level-meter"><div style="width:${(done / lessons.length) * 100}%"></div></div></div>
          <span class="level-count">${num(done)}/${num(lessons.length)}</span>
        </div>`;
      const items = document.createElement('div');
      items.className = 'lesson-items';
      lessons.forEach((l, i) => {
        if (!lessonMatches(l)) return;
        shown++;
        const b = bestFor(l.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lesson-item' + (S.lesson && S.lesson.id === l.id ? ' active' : '');
        btn.innerHTML = `
          <span class="li-num">${num(i + 1)}</span>
          <span class="li-body"><span class="li-title">${esc(l.title[lang])}</span>
            <span class="li-preview" lang="km">${esc(truncateClusters(l.text, 26))}</span></span>
          <span class="li-stars" title="${b ? esc(`${Math.round(b.wpm)} WPM · ${Math.round(b.acc)}%`) : ''}">${starsHtml(b ? b.stars : 0)}</span>`;
        btn.addEventListener('click', () => { loadLesson(l.id); closeSidebar(); });
        items.appendChild(btn);
      });
      sec.appendChild(items);
      list.appendChild(sec);
    });
    if (lessonQuery.trim() && !shown) list.innerHTML = `<div class="lesson-empty"><i class="fa-regular fa-face-frown"></i>${esc(t('noLessonFound'))}</div>`;
  }

  function closeSidebar() {
    const el = $('#lessonSidebar');
    const oc = bootstrap.Offcanvas.getInstance(el);
    if (oc) oc.hide();
  }

  function renderLessonHeader() {
    if (!S.lesson) return;
    const lv = levelOf(S.lesson.level);
    const badge = $('#lessonLevelBadge');
    badge.style.setProperty('--lc', lv.color);
    badge.innerHTML = `<i class="fa-solid ${lv.icon}"></i>${esc(lv[lang])}`;
    $('#lessonTitle').textContent = S.lesson.title[lang];
    $('#lessonDesc').textContent = S.lesson.desc[lang];
  }

  function loadLesson(id) {
    S.lesson = lessonOf(id) || lessonsFor()[0];
    settings.typingLang = lessonLang(S.lesson);
    settings.lastLessons = Object.assign({}, settings.lastLessons, { [typingLang()]: S.lesson.id });
    saveSettings();
    applyTypingLang();
    resetTest();
    renderLessonHeader();
    renderLessonList();
    if (currentView !== 'practice') switchView('practice');
  }

  /* ================================================================
     Timer settings
     ================================================================ */
  const PRESETS = [1, 3, 5, 10, 15];
  function renderDurationButtons() {
    const g = $('#durationGroup');
    const curMin = settings.duration / 60;
    const isPreset = PRESETS.includes(curMin);
    g.innerHTML =
      PRESETS.map(m => `<button type="button" data-min="${m}" class="${isPreset && curMin === m ? 'active' : ''}">${num(m)} ${esc(t('minute'))}</button>`).join('') +
      `<button type="button" data-min="custom" class="${!isPreset ? 'active' : ''}"><i class="fa-solid fa-sliders me-1"></i>${esc(isPreset ? t('custom') : `${num(+curMin.toFixed(2))} ${t('minute')}`)}</button>`;
    $$('button', g).forEach(b => b.addEventListener('click', () => {
      if (b.dataset.min === 'custom') {
        $('#customWrap').classList.toggle('d-none');
        $('#customMin').value = +curMin.toFixed(2);
        $('#customMin').focus();
        return;
      }
      $('#customWrap').classList.add('d-none');
      setDuration(+b.dataset.min * 60);
    }));
    updateButtons();
  }
  function setDuration(sec) {
    settings.duration = Math.round(sec);
    saveSettings();
    renderDurationButtons();
    if (S.status === 'idle' || S.status === 'finished') resetTest();
  }
  function applyCustom() {
    const v = parseFloat($('#customMin').value);
    if (!isFinite(v) || v <= 0) return;
    const mins = Math.min(120, Math.max(0.25, v));
    $('#customWrap').classList.add('d-none');
    setDuration(mins * 60);
  }

  /* ================================================================
     Progress view
     ================================================================ */
  function renderProgress() {
    const sel = $('#filterStudent');
    const prev = sel.value || (history.some(h => h.student === studentKey()) ? 'u:' + studentKey() : '__all');
    const names = [...new Set(history.map(h => h.student))].sort((a, b) => a.localeCompare(b));
    sel.innerHTML = `<option value="__all">${esc(t('allStudents'))}</option>` +
      names.map(n => `<option value="u:${esc(n)}">${esc(studentLabel(n))}</option>`).join('');
    sel.value = [...sel.options].some(o => o.value === prev) ? prev : '__all';
    const f = sel.value;
    const rows = history.filter(h => f === '__all' || 'u:' + h.student === f);

    // Summary cards
    const best = rows.reduce((m, h) => Math.max(m, h.wpm), 0);
    const avgAcc = rows.length ? rows.reduce((s, h) => s + h.acc, 0) / rows.length : 0;
    const totalSec = rows.reduce((s, h) => s + h.time, 0);
    const passed = new Set(rows.filter(h => h.stars > 0).map(h => h.lessonId));
    const card = (label, value, icon, color) => `
      <div class="col-6 col-xl"><div class="p-card" style="--sc:${color}">
        <div class="p-icon"><i class="fa-solid ${icon}"></i></div>
        <div><div class="p-label">${esc(label)}</div><div class="p-value">${value}</div></div>
      </div></div>`;
    const hrs = Math.floor(totalSec / 3600), mins = Math.floor((totalSec % 3600) / 60);
    $('#progressCards').innerHTML =
      card(t('sessions'), num(rows.length), 'fa-list-check', '#1565c0') +
      card(t('bestSpeed'), `${num(Math.round(best))} <small class="fs-6 text-muted">${esc(t('wpm'))}</small>`, 'fa-gauge-high', '#0ea5e9') +
      card(t('avgAccuracy'), `${num(Math.round(avgAcc))}%`, 'fa-bullseye', '#16a34a') +
      card(t('totalTime'), hrs ? `${num(hrs)}h ${num(mins)}m` : `${num(mins)}m ${num(totalSec % 60)}s`, 'fa-clock', '#f59e0b') +
      card(t('lessonsDone'), `${num(passed.size)}/${num(ALL_LESSONS.length)}`, 'fa-award', '#8b5cf6');

    // Level progress
    $('#levelProgress').innerHTML = LEVELS.map(lv => {
      const ls = ALL_LESSONS.filter(l => l.level === lv.id);
      const d = ls.filter(l => passed.has(l.id)).length;
      const pct = Math.round((d / ls.length) * 100);
      return `<div class="lv-row"><div class="d-flex justify-content-between"><span><i class="fa-solid ${lv.icon} me-2" style="color:${lv.color}"></i>${esc(lv[lang])}</span><span>${num(d)}/${num(ls.length)}</span></div>
        <div class="progress"><div class="progress-bar" style="width:${pct}%;background:${lv.color}"></div></div></div>`;
    }).join('');

    // Chart (last 30 sessions)
    const recent = rows.slice(-30);
    if (progressChart) progressChart.destroy();
    progressChart = new Chart($('#progressChart'), {
      type: 'line',
      data: {
        labels: recent.map((h, i) => num(rows.length - recent.length + i + 1)),
        datasets: [
          { label: `${t('speed')} (${t('wpm')})`, data: recent.map(h => h.wpm), borderColor: '#1565c0', backgroundColor: 'rgba(21,101,192,.12)', fill: true, tension: .35, yAxisID: 'y' },
          { label: `${t('accuracy')} (%)`, data: recent.map(h => h.acc), borderColor: '#16a34a', backgroundColor: '#16a34a', borderDash: [5, 4], tension: .35, yAxisID: 'y1' }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { callbacks: { title: items => { const h = recent[items[0].dataIndex]; const l = lessonOf(h.lessonId); return `${l ? l.title[lang] : h.lessonId} · ${studentLabel(h.student)}`; } } }
        },
        scales: {
          y: { beginAtZero: true, title: { display: true, text: t('wpm') } },
          y1: { min: 0, max: 100, position: 'right', grid: { drawOnChartArea: false }, title: { display: true, text: '%' } }
        }
      }
    });

    // History table
    const body = $('#historyBody');
    if (!rows.length) {
      body.innerHTML = `<tr><td colspan="9"><div class="empty-state"><i class="fa-regular fa-folder-open"></i>${esc(t('noHistory'))}</div></td></tr>`;
      return;
    }
    const locale = lang === 'km' ? 'km-KH' : 'en-GB';
    body.innerHTML = rows.slice().reverse().slice(0, 300).map(h => {
      const l = lessonOf(h.lessonId);
      const lv = levelOf(h.level);
      let d;
      try { d = new Date(h.date).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' }); } catch (e) { d = h.date; }
      return `<tr>
        <td>${esc(d)}</td><td>${esc(studentLabel(h.student))}</td>
        <td><i class="fa-solid ${lv.icon} me-1" style="color:${lv.color}"></i>${l && lessonLang(l) === 'en' ? '<span class="lang-badge">EN</span>' : '<span class="lang-badge km">ខ្មែរ</span>'}${esc(l ? l.title[lang] : h.lessonId)}</td>
        <td class="text-end fw-semibold">${num(Math.round(h.wpm))}</td><td class="text-end">${num(h.cpm)}</td>
        <td class="text-end">${num(Math.round(h.acc))}%</td><td class="text-end text-danger">${num(h.incorrect)}</td>
        <td class="text-end">${fmtTime(h.time * 1000, false)}</td><td class="stars-cell">${starsHtml(h.stars)}</td></tr>`;
    }).join('');
  }

  function filteredRows() {
    const f = $('#filterStudent').value || '__all';
    return history.filter(h => f === '__all' || 'u:' + h.student === f);
  }

  function exportCsv() {
    const rows = filteredRows();
    const head = ['Date', 'Student', 'Level', 'Lesson', 'Duration (s)', 'Time used (s)', 'WPM', 'CPM', 'Accuracy (%)', 'Correct', 'Incorrect', 'Progress (%)', 'Completed', 'Stars'];
    const q = v => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [head.map(q).join(',')].concat(rows.map(h => {
      const l = lessonOf(h.lessonId);
      return [h.date, studentLabel(h.student), levelOf(h.level).en, l ? `${l.title.en} / ${l.title.km}` : h.lessonId,
        h.duration, h.time, h.wpm, h.cpm, h.acc, h.correct, h.incorrect, h.progress, h.completed ? 'yes' : 'no', h.stars].map(q).join(',');
    }));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `khmer-typing-history-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function clearHistory() {
    if (!history.length) return;
    const ok = await kttConfirm({
      title: t('clearHistory'), text: t('confirmClear'), ok: t('clearHistory'),
      icon: 'fa-trash-can', tone: 'danger'
    });
    if (!ok) return;
    const f = $('#filterStudent').value || '__all';
    history = f === '__all' ? [] : history.filter(h => 'u:' + h.student !== f);
    saveHistory();
    $('#filterStudent').value = '__all';
    renderProgress();
    renderLessonList();
  }

  /* ================================================================
     Views, language, settings
     ================================================================ */
  function switchView(v) {
    currentView = v;
    $$('.app-tabs .nav-link').forEach(b => b.classList.toggle('active', b.dataset.view === v));
    $('#view-practice').classList.toggle('d-none', v !== 'practice');
    $('#view-progress').classList.toggle('d-none', v !== 'progress');
    if (v === 'practice') scheduleFit();
    if (v === 'progress') { if (S.status === 'running') pauseTest(); renderProgress(); }
  }

  function applyLang() {
    tooltips.forEach(tt => tt.dispose()); tooltips = [];
    document.documentElement.lang = lang;
    $$('[data-i18n]').forEach(el => (el.textContent = t(el.dataset.i18n)));
    $$('[data-i18n-ph]').forEach(el => (el.placeholder = t(el.dataset.i18nPh)));
    $$('[data-i18n-title]').forEach(el => (el.title = t(el.dataset.i18nTitle)));
    $('#helpBody').innerHTML = t('helpBody');
    $('#langToggle').textContent = lang === 'km' ? 'EN' : 'ខ្មែរ';
    document.title = `SEALS Typing | ${t('appTitle')} - ${t('schoolName')}`;
    if (window.Chart) Chart.defaults.font.family = "'Noto Sans Khmer', 'Inter', sans-serif";
    buildKeyboard();
    renderLegend();
    renderDurationButtons();
    renderLessonList();
    renderLessonHeader();
    updateGuide(); updateStats(); updateTimer(); updateInputDisplay();
    if (currentView === 'progress') renderProgress();
    updateFsButton();
    $('#footerLessonCount').textContent = num(ALL_LESSONS.length);
    builtFor = typingLang();
    applyTypingLang();
    setTimeout(initTooltips, 0);
    if ($('#textScaleVal')) $('#textScaleVal').textContent = num(Math.round((settings.textScale || 1) * 100)) + '%';
    scheduleFit();
  }

  /* ---------------- Fit the hands into the space left in the keyboard card ----------------
     On desktop the keyboard card is stretched to end level with the lesson list.
     Grow the hands into any free space, or shrink them if the card overflows. */
  function fitHands() {
    const svgs = $$('.hand svg');
    if (!svgs.length) return;
    if (window.innerWidth < 992 || !settings.showHands || currentView !== 'practice') {
      svgs.forEach(s => (s.style.height = ''));
      return;
    }
    const noSidebar = document.body.classList.contains('is-fullscreen') || document.body.classList.contains('sidebar-collapsed');
    const target = noSidebar
      ? $('.practice-view').getBoundingClientRect().top + window.innerHeight - 96
      : $('.sidebar-card').getBoundingClientRect().bottom;
    for (let pass = 0; pass < 2; pass++) {
      const row = $('.kb-card .hands-row').getBoundingClientRect();
      const col = $('#handColL').getBoundingClientRect();
      const free = row.height - col.height;
      const overflow = Math.max(0, $('.kb-card').getBoundingClientRect().bottom - target);
      const cur = svgs[0].getBoundingClientRect().height;
      const h = Math.round(Math.max(80, Math.min(260, cur + free - overflow - 4)));
      if (Math.abs(h - cur) < 2) break;
      svgs.forEach(s => (s.style.height = h + 'px'));
    }
  }
  let fitRaf = 0;
  const scheduleFit = () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitHands); };
  window.addEventListener('resize', scheduleFit);
  // Re-fit when the text/stats row changes height (text size, long words, wrapping).
  if ('ResizeObserver' in window) new ResizeObserver(scheduleFit).observe(document.querySelector('.mid-row'));

  /* ---------------- Lesson list: hide / show ----------------
     Desktop: collapse the column (remembered). Tablet/phone: open the slide-in panel. */
  function applySidebar() {
    const collapsed = !!settings.sidebarCollapsed;
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    $('#btnSidebar').classList.toggle('active', collapsed && window.innerWidth >= 992);
    $('#btnSidebar').setAttribute('aria-expanded', String(!collapsed));
    scheduleFit();
    setTimeout(scrollCurrent, 50);
  }
  function toggleSidebar() {
    if (window.innerWidth < 992) {
      bootstrap.Offcanvas.getOrCreateInstance($('#lessonSidebar')).toggle();
      return;
    }
    settings.sidebarCollapsed = !settings.sidebarCollapsed;
    saveSettings();
    applySidebar();
  }

  /* ---------------- Lesson text size (A− / A+) ---------------- */
  const TEXT_SCALES = [0.85, 1, 1.15, 1.3, 1.5];
  function applyTextScale() {
    let i = TEXT_SCALES.indexOf(settings.textScale);
    if (i < 0) { i = 1; settings.textScale = 1; }
    document.documentElement.style.setProperty('--lt-scale', settings.textScale);
    $('#btnTextSmaller').disabled = i === 0;
    $('#btnTextLarger').disabled = i === TEXT_SCALES.length - 1;
    $('#textScaleVal').textContent = num(Math.round(settings.textScale * 100)) + '%';
    scheduleFit();
    setTimeout(scrollCurrent, 30);
  }
  function stepTextScale(d) {
    const i = Math.max(0, TEXT_SCALES.indexOf(settings.textScale));
    settings.textScale = TEXT_SCALES[Math.min(TEXT_SCALES.length - 1, Math.max(0, i + d))];
    saveSettings();
    applyTextScale();
    focusInput();
  }

  /* ---------------- Typing language (Khmer / English) ---------------- */
  let builtFor = null;
  function applyTypingLang() {
    const tl = typingLang();
    document.body.classList.toggle('typing-en', tl === 'en');
    $$('.typing-switch button').forEach(b => b.classList.toggle('active', b.dataset.tl === tl));
    $('#lessonText').lang = $('#typedLine').lang = $('#guidePanel').lang = tl;
    if (builtFor !== tl) { builtFor = tl; buildKeyboard(); }
  }
  function setTypingLang(tl) {
    if (tl === typingLang()) return;
    const list = lessonsFor(tl);
    const id = (settings.lastLessons && settings.lastLessons[tl]) || list[0].id;
    loadLesson(lessonOf(id) ? id : list[0].id);
    focusInput();
  }

  /* ---------------- Confirm dialog (replaces the browser's confirm()) ----------------
     kttConfirm({ title, text, ok, cancel, icon, tone, who }) → Promise<boolean> */
  const confirmEl = $('#confirmModal');
  const confirmModal = new bootstrap.Modal(confirmEl);
  function kttConfirm(opts) {
    const o = Object.assign({ cancel: t('cancel'), ok: 'OK', icon: 'fa-circle-question', tone: 'danger' }, opts);
    return new Promise(resolve => {
      let result = false;
      $('#confirmTitle').textContent = o.title || '';
      $('#confirmText').textContent = o.text || '';
      $('#confirmCancel').textContent = o.cancel;
      $('#confirmOk').innerHTML = `<i class="fa-solid ${o.okIcon || o.icon} me-2"></i>${esc(o.ok)}`;
      $('#confirmOk').className = 'btn ' + (o.tone === 'danger' ? 'btn-danger' : 'btn-primary');
      $('#confirmIcon').className = 'confirm-icon tone-' + o.tone;
      $('#confirmIcon').innerHTML = `<i class="fa-solid ${o.icon}"></i>`;
      const who = $('#confirmWho');
      who.classList.toggle('d-none', !o.who);
      if (o.who) { $('#confirmWhoName').textContent = o.who.name; $('#confirmWhoSub').textContent = o.who.sub || ''; }
      $('#confirmOk').onclick = () => { result = true; confirmModal.hide(); };
      confirmEl.addEventListener('shown.bs.modal', () => $('#confirmCancel').focus(), { once: true });
      confirmEl.addEventListener('hidden.bs.modal', () => resolve(result), { once: true });
      confirmModal.show();
    });
  }
  window.kttConfirm = kttConfirm;
  window.kttStudentLabel = () => studentLabel(studentKey());

  /* ---------------- Tooltips for icon-only buttons ---------------- */
  let tooltips = [];
  function initTooltips() {
    tooltips.forEach(tt => tt.dispose());
    tooltips = [];
    if (!window.bootstrap || !bootstrap.Tooltip || matchMedia('(hover: none)').matches) return;
    $$('.app-nav [title], .control-card [title], .text-size [title], #btnSidebarClose[title]').forEach(el => {
      if (!el.getAttribute('title')) return;
      tooltips.push(new bootstrap.Tooltip(el, { trigger: 'hover', placement: 'bottom', container: 'body' }));
    });
  }

  /* ---------------- Full screen ---------------- */
  const rootEl = document.documentElement;
  const fsSupported = !!(rootEl.requestFullscreen || rootEl.webkitRequestFullscreen);
  const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function toggleFullscreen() {
    try {
      const p = isFullscreen()
        ? (document.exitFullscreen || document.webkitExitFullscreen).call(document)
        : (rootEl.requestFullscreen || rootEl.webkitRequestFullscreen).call(rootEl);
      if (p && p.catch) p.catch(() => {});
    } catch (e) { /* not allowed */ }
  }
  function updateFsButton() {
    const btn = $('#btnFullscreen');
    if (!fsSupported) { btn.classList.add('d-none'); return; }
    const on = isFullscreen();
    document.body.classList.toggle('is-fullscreen', on);
    btn.classList.toggle('active', on);
    btn.querySelector('i').className = 'fa-solid ' + (on ? 'fa-compress' : 'fa-expand');
    const label = t(on ? 'exitFullscreen' : 'fullscreen');
    $('#fsLabel').textContent = label;
    btn.title = label;
    btn.setAttribute('aria-label', label);
  }
  function onFsChange() {
    updateFsButton();
    initTooltips();
    scheduleFit();
    setTimeout(() => { scrollCurrent(); if (currentView === 'practice') focusInput(); }, 150);
  }
  document.addEventListener('fullscreenchange', onFsChange);
  document.addEventListener('webkitfullscreenchange', onFsChange);

  function applyVisibility() {
    $('#keyboardWrap').classList.toggle('d-none', !settings.showKeyboard);
    $('#handColL').classList.toggle('d-none', !settings.showHands);
    $('#handColR').classList.toggle('d-none', !settings.showHands);
    if (typeof scheduleFit === 'function') scheduleFit();
  }

  function bindSettings() {
    const map = { swBuiltin: 'builtin', swSound: 'sound', swKeyboard: 'showKeyboard', swHands: 'showHands', swRepeat: 'repeat', swStrict: 'stopOnError' };
    Object.entries(map).forEach(([id, key]) => {
      const el = $('#' + id);
      el.checked = !!settings[key];
      el.addEventListener('change', () => {
        settings[key] = el.checked;
        saveSettings();
        applyVisibility();
        if (key === 'builtin' && el.checked) $('#latinWarn').classList.add('d-none');
        if (key === 'stopOnError' && S.lesson) resetTest();
      });
    });
  }

  /* ================================================================
     Input handling
     ================================================================ */
  function flushCapture() {
    const v = cap.value;
    cap.value = '';
    for (const ch of v) handleChar(ch);
  }
  cap.addEventListener('input', e => { if (!e.isComposing) flushCapture(); });
  cap.addEventListener('compositionend', flushCapture);
  // Touch keyboards may not send a Backspace keydown — catch the delete as a fallback.
  let lastBackspaceAt = 0;
  cap.addEventListener('beforeinput', e => {
    if (e.inputType && e.inputType.startsWith('delete')) {
      e.preventDefault();
      if (performance.now() - lastBackspaceAt > 80) handleBackspace();
    }
  });
  cap.addEventListener('paste', e => e.preventDefault());
  cap.addEventListener('drop', e => e.preventDefault());
  cap.addEventListener('focus', () => { $('#typeArea').classList.add('focused'); $('#typeHint').classList.add('d-none'); updateInputDisplay(); });
  cap.addEventListener('blur', () => {
    $('#typeArea').classList.remove('focused');
    $('#typeHint').classList.toggle('d-none', S.pos > 0 || S.status !== 'idle');
    updateInputDisplay();
  });
  $('#typeArea').addEventListener('mousedown', e => { if (e.target !== cap) { e.preventDefault(); focusInput(); } });

  document.addEventListener('keydown', e => {
    if (!document.documentElement.classList.contains('authed')) return; // login screen is showing
    if (document.documentElement.classList.contains('app-is-loading')) return; // loading screen is showing
    if (currentView !== 'practice') return;
    if (document.querySelector('.modal.show')) return;
    const tgt = e.target;
    const isCap = tgt === cap;
    if (!isCap && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT' || tgt.isContentEditable)) return;
    if (e.ctrlKey && !e.altKey) return;   // keep browser shortcuts (Ctrl+R etc.)
    if (e.metaKey) return;

    flashKey(e.code, 'pressed');

    if (e.key === 'Escape') { e.preventDefault(); togglePause(); return; }
    if (e.key === 'Tab' && isCap && !e.shiftKey && S.status !== 'idle') { e.preventDefault(); resetTest(); focusInput(); return; }
    if (e.key === 'Enter' && S.status === 'finished' && (isCap || tgt === document.body)) { e.preventDefault(); resetTest(); focusInput(); return; }
    if (S.status === 'paused' || S.status === 'finished') return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      lastBackspaceAt = performance.now();
      if (!isCap) focusInput();
      handleBackspace();
      return;
    }

    if (settings.builtin) {
      const altGr = e.getModifierState && (e.getModifierState('AltGraph') || (e.ctrlKey && e.altKey));
      let str = null;
      if (e.code === 'Space') str = ' ';
      else if (KEYS()[e.code]) {
        const k = KEYS()[e.code];
        str = altGr ? k.g || null : e.shiftKey ? k.s : k.n;
      }
      if (str) {
        e.preventDefault();
        if (!isCap) focusInput();
        for (const ch of str) handleChar(ch);
      }
      return;
    }
    // Native Khmer keyboard: route keystrokes into the capture field.
    if (!isCap && (e.key.length === 1 || e.key === 'Process' || e.key === 'Unidentified')) {
      if (e.key === ' ' && tgt.tagName === 'BUTTON') e.preventDefault();
      focusInput();
      if (e.key === ' ' && tgt.tagName === 'BUTTON') handleChar(' ');
    }
  });

  /* ================================================================
     Wire up UI
     ================================================================ */
  $('#btnFullscreen').addEventListener('click', toggleFullscreen);
  $('#btnSidebar').addEventListener('click', toggleSidebar);
  $('#btnTextSmaller').addEventListener('click', () => stepTextScale(-1));
  $('#btnTextLarger').addEventListener('click', () => stepTextScale(1));
  $('#btnSidebarClose').addEventListener('click', toggleSidebar);
  window.addEventListener('resize', () => $('#btnSidebar').classList.toggle('active', !!settings.sidebarCollapsed && window.innerWidth >= 992));
  $$('.typing-switch button').forEach(b => b.addEventListener('click', () => setTypingLang(b.dataset.tl)));
  $('#btnStart').addEventListener('click', startTest);
  $('#btnPause').addEventListener('click', pauseTest);
  $('#btnResume').addEventListener('click', resumeTest);
  $('#overlayResume').addEventListener('click', resumeTest);
  $('#btnRestart').addEventListener('click', () => { resetTest(); focusInput(); });
  $('#customApply').addEventListener('click', applyCustom);
  $('#customMin').addEventListener('keydown', e => { if (e.key === 'Enter') applyCustom(); });
  $('#enableBuiltin').addEventListener('click', () => {
    settings.builtin = true; saveSettings();
    $('#swBuiltin').checked = true;
    $('#latinWarn').classList.add('d-none');
    focusInput();
  });
  $('#btnRetry').addEventListener('click', () => { resultModal.hide(); resetTest(); setTimeout(focusInput, 350); });
  $('#btnNext').addEventListener('click', () => { resultModal.hide(); nextLesson(); });
  $('#doneRetry').addEventListener('click', () => { resetTest(); focusInput(); });
  $('#doneNext').addEventListener('click', nextLesson);
  $('#doneResults').addEventListener('click', () => { if (S.lastRec) showResults(S.lastRec); });
  $('#lessonSearch').addEventListener('input', e => { lessonQuery = e.target.value; renderLessonList(); });
  // After closing the results, put the cursor back so Enter / Tab work right away.
  $('#resultModal').addEventListener('hidden.bs.modal', () => { if (currentView === 'practice') focusInput(); });
  $$('.app-tabs .nav-link').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
  $('#langToggle').addEventListener('click', () => {
    lang = lang === 'km' ? 'en' : 'km';
    settings.lang = lang; saveSettings();
    applyLang();
  });
  const nameInput = $('#studentName');
  nameInput.value = settings.student;
  nameInput.addEventListener('input', () => { settings.student = nameInput.value; saveSettings(); renderLessonList(); });
  nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') { nameInput.blur(); focusInput(); } });
  $('#filterStudent').addEventListener('change', renderProgress);
  $('#btnExport').addEventListener('click', exportCsv);
  $('#btnClear').addEventListener('click', clearHistory);
  // Login / logout (see auth.js)
  document.addEventListener('ktt:logout', () => { if (S.status === 'running') pauseTest(); });
  document.addEventListener('ktt:ready', () => { scheduleFit(); if (currentView === 'practice') focusInput(); });
  document.addEventListener('ktt:login', () => { scheduleFit(); setTimeout(() => { scrollCurrent(); if (currentView === 'practice') focusInput(); }, 80); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && S.status === 'running') pauseTest(); });

  /* ---------------- Init ---------------- */
  buildHands();
  bindSettings();
  applySidebar();
  applyTextScale();
  applyVisibility();
  if (!settings.lastLessons) settings.lastLessons = { km: settings.lastLesson || 'b1', en: 'e-b1' };
  S.lesson = lessonOf(settings.lastLessons[typingLang()]) || lessonsFor()[0];
  applyLang();
  resetTest();
  renderLessonHeader();
  renderLessonList();
  // Fonts load async: re-check scroll positions once ready.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { scrollCurrent(); scheduleFit(); });
  scheduleFit();
})();
