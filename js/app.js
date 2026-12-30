/* Pickle Gym — интерфейс приложения. */
(function () {
  'use strict';
  /* Логотип: пиклбольный мяч с отверстиями (сгенерирован scripts/ball.js). */
  let ballN = 0;
  const BALL = '<defs><radialGradient id="pgBall" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stop-color="#f2ffb8"/><stop offset="0.45" stop-color="#d4ff3a"/><stop offset="1" stop-color="#93b31c"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#pgBall)"/><g fill="#55690c" opacity="0.55"><ellipse cx="40.2" cy="38.3" rx="7.3" ry="7.7" transform="rotate(-130 40.2 38.3)"/><ellipse cx="70.7" cy="48.9" rx="7.0" ry="7.7" transform="rotate(-3 70.7 48.9)"/><ellipse cx="48.2" cy="69.6" rx="7.1" ry="7.7" transform="rotate(95 48.2 69.6)"/><ellipse cx="19.9" cy="61.6" rx="5.8" ry="7.7" transform="rotate(159 19.9 61.6)"/><ellipse cx="14.1" cy="32.9" rx="4.4" ry="7.7" transform="rotate(-155 14.1 32.9)"/><ellipse cx="36.5" cy="12.2" rx="4.3" ry="7.7" transform="rotate(-110 36.5 12.2)"/><ellipse cx="64.8" cy="20.3" rx="5.6" ry="7.7" transform="rotate(-64 64.8 20.3)"/><ellipse cx="93.1" cy="45.7" rx="3.5" ry="7.7" transform="rotate(-6 93.1 45.7)"/><ellipse cx="86.4" cy="68.5" rx="4.2" ry="7.7" transform="rotate(27 86.4 68.5)"/><ellipse cx="69.2" cy="85.6" rx="4.3" ry="7.7" transform="rotate(62 69.2 85.6)"/><ellipse cx="46.2" cy="92.2" rx="3.7" ry="7.7" transform="rotate(95 46.2 92.2)"/><ellipse cx="23.5" cy="86.7" rx="2.8" ry="7.7" transform="rotate(126 23.5 86.7)"/><ellipse cx="7.2" cy="70.6" rx="1.5" ry="7.7" transform="rotate(154 7.2 70.6)"/><ellipse cx="71.3" cy="7.0" rx="1.2" ry="7.7" transform="rotate(-64 71.3 7.0)"/><ellipse cx="87.6" cy="23.2" rx="2.4" ry="7.7" transform="rotate(-36 87.6 23.2)"/></g>';
  const ballSvg = () => '<svg class="brand-dot" viewBox="0 0 100 100" aria-hidden="true">' + BALL.replace(/pgBall/g, 'pgBall' + ++ballN) + '</svg>';


  const { EX, PROGRAM, ORDER, schemeFor, planScheme, weekLevel, Figure, bodyMap, muscleNames, TRACKS, planList } = window.PG;
  /* Программы: «Пиклбол» — для всех, «Силуэт» — только для профиля с женской фигурой.
   * У каждой своя очередь тренировок, недели, серия и уровень. */
  const canShape = (p) => p.preset === 1;
  const trackOf = (p) => TRACKS[canShape(p) && p.track === 'shape' ? 'shape' : 'pickle'];
  const isShape = (p) => trackOf(p).id === 'shape';
  const keyTrack = (k) => (PROGRAM[k] && PROGRAM[k].track) || 'pickle';
  const wLabel = (k) => (PROGRAM[k] && PROGRAM[k].label) || k;
  const isMain = (k) => !!PROGRAM[k] && !PROGRAM[k].extra;
  const mainHist = (p) => p.history.filter((e) => trackOf(p).order.includes(e.w));
  /* Круг программы: сколько раз пройдены все три тренировки. От него зависит выбор в слотах с чередованием. */
  function roundFor(p, key) {
    const o = trackOf(p).order, n = mainHist(p).length, i = o.indexOf(key);
    return i < 0 ? 0 : Math.floor((n + ((i - (n % o.length) + o.length) % o.length)) / o.length);
  }
  const listFor = (p, key) => planList(key, roundFor(p, key));
  function applyTheme() { document.documentElement.classList.toggle('shape', isShape(prof())); }
  const KEY = 'pickle-gym.v1';
  const LEVELS = { easy: 'Легко', normal: 'Нормально', hard: 'Сложно' };
  const LEVEL_KEYS = ['easy', 'normal', 'hard'];
  const $app = document.getElementById('app');

  /* ---------- хранилище ---------- */
  function freshProfile(id, name, preset) {
    return { id, name, preset, level: null, weights: {}, streak: {}, history: [], height: '', bodyweight: '' };
  }
  function defaults() {
    return {
      v: 1, active: 'p1',
      profiles: { p1: freshProfile('p1', '', 0) },
      settings: { beep: true, voice: true, neural: true, explain: true, voiceName: '', voiceRate: 1, countVoice: false, vibrate: true, tempo: 1, remind: { days: [1, 3, 5], time: '18:00', nudge: false } },
    };
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || defaults(); } catch (e) { S = defaults(); }
  // миграция: пустой второй профиль из первой версии убираем
  if (S.profiles.p2 && !S.profiles.p2.history.length && /^(Профиль 2)?$/.test(S.profiles.p2.name)) {
    delete S.profiles.p2; if (S.active === 'p2') S.active = 'p1';
  }
  S.settings = Object.assign({ tempo: 1, neural: true, explain: true, voiceName: '', voiceRate: 1, remind: { days: [1, 3, 5], time: '18:00', nudge: false } }, S.settings);
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* хранилище недоступно */ }
    syncMeta();
    syncVoice();
  };
  /* Записи «Силуэта» нужны на устройстве, только если есть женский профиль. */
  function syncVoice() { if (window.PG.voice) window.PG.voice.useShape(Object.values(S.profiles).some(canShape)); }
  /* Данные для фоновых напоминаний: service worker не видит localStorage, поэтому кладём их в Cache. */
  function syncMeta() {
    if (!('caches' in window)) return;
    const last = Object.values(S.profiles).map((x) => (x.history.find((e) => isMain(e.w)) || {}).date).filter(Boolean).sort().pop() || null;
    const meta = { nudge: !!S.settings.remind.nudge, last, name: (S.profiles[S.active] || {}).name || '' };
    caches.open('pg-meta').then((c) => c.put('meta', new Response(JSON.stringify(meta)))).catch(() => {});
  }
  const prof = () => S.profiles[S.active];

  /* ---------- утилиты ---------- */
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, a, b, c) => { const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c; };
  const fmtTime = (s) => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const initial = (n) => (n || '?').trim().charAt(0).toUpperCase();

  const ICON = {
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.6 2-4.5.3 1.6 1 2.5 2 3 0-3 0-5.5 1-8.5z"/></svg>',
    dumbbell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.9l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5z"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  };

  /* ---------- звук, голос, вибрация ---------- */
  let actx = null;
  function audioUnlock() {
    try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { /* нет звука */ }
  }
  function beep(freq = 880, dur = 0.09, vol = 0.18) {
    if (!S.settings.beep || !actx) return;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(vol, actx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur + 0.02);
  }
  /* Голос берётся из системы телефона. Выбираем лучший русский: «улучшенные»,
   * нейросетевые и онлайн-голоса звучат заметно естественнее стандартных. */
  let voices = [];
  function loadVoices() {
    try { voices = speechSynthesis.getVoices().filter((v) => /^ru/i.test(v.lang)); } catch (e) { voices = []; }
  }
  const voiceScore = (v) =>
    (/natural|neural|online|premium|enhanced|улучш|wavenet/i.test(v.name) ? 10 : 0) +
    (/google|microsoft|milena|милена|yuri|юрий|svetlana|светлана|dmitry|дмитрий/i.test(v.name) ? 3 : 0) +
    (v.localService === false ? 1 : 0);
  function currentVoice() {
    if (!voices.length) loadVoices();
    return voices.find((v) => v.name === S.settings.voiceName) || voices.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null;
  }
  if ('speechSynthesis' in window) {
    loadVoices();
    speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', () => { loadVoices(); if (window.PG.onVoices) window.PG.onVoices(); });
  }
  /* Текст для синтеза: диапазоны и градусы словами. */
  const speakable = (t) => t.replace(/%/g, ' процентов').replace(/(\d+)\s*[–-]\s*(\d+)/g, '$1 до $2').replace(/°/g, ' градусов').replace(/[«»]/g, '');
  /* Голос: нейроголос (готовые записи, js/voice.js) или синтез речи телефона.
     text — строка или массив фраз; фразы без записи договаривает голос телефона. */
  const VOICE = window.PG.voice;
  const neuralOn = () => !!(S.settings.neural && VOICE && VOICE.available());
  function sysSpeak(text, done) {
    if (!('speechSynthesis' in window)) { if (done) done(); return; }
    try {
      const u = new SpeechSynthesisUtterance(speakable(text));
      u.lang = 'ru-RU'; u.rate = S.settings.voiceRate || 1;
      const v = currentVoice();
      if (v) u.voice = v;
      if (done) { u.onend = done; u.onerror = done; }
      speechSynthesis.speak(u);
    } catch (e) { if (done) done(); }
  }
  function stopVoice() {
    if (VOICE) VOICE.stop();
    try { speechSynthesis.cancel(); } catch (e) { /* */ }
  }
  function say(text, force) {
    if (!S.settings.voice && !force) return;
    const parts = Array.isArray(text) ? text.filter(Boolean) : [text];
    stopVoice();
    if (neuralOn()) VOICE.play(parts, { rate: S.settings.voiceRate || 1, fallback: sysSpeak });
    else sysSpeak(parts.join(' '));
  }
  /* Примерная длительность фразы в секундах (для паузы перед упражнением). */
  function sayLength(parts) {
    const t = parts.filter(Boolean);
    const d = neuralOn() ? VOICE.duration(t.filter((x) => VOICE.has(x))) + t.filter((x) => !VOICE.has(x)).join(' ').length / 13 : speakable(t.join(' ')).length / 13;
    return d / (S.settings.voiceRate || 1);
  }
  const buzz = (ms) => { if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(ms); };

  let wakeLock = null;
  async function keepAwake(on) {
    try {
      if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
      else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
    } catch (e) { /* не поддерживается */ }
  }

  /* ---------- программа и прогресс ---------- */
  const available = () => trackOf(prof()).order;
  /* Неделя программы засчитывается по календарю, если в ней было хотя бы 2 тренировки.
     Лишние тренировки не ускоряют рост нагрузки, пропуски не ломают программу. */
  function weekKey(date) {
    const d = new Date(date); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function weekInfo(p) {
    const now = weekKey(new Date());
    const per = {};
    mainHist(p).forEach((e) => { const k = weekKey(e.date); per[k] = (per[k] || 0) + 1; });
    const past = Object.keys(per).filter((k) => k !== now && per[k] >= 2).sort((a, b) => new Date(a) - new Date(b));
    const week = past.length + 1;
    const inWeek = per[now] || 0;
    return { n: mainHist(p).length, week, cycleWeek: ((week - 1) % 8) + 1, inWeek, past: past.map((k) => per[k]) };
  }
  function nextWorkout(p) { const av = available(); return av[mainHist(p).length % av.length]; }
  const ownLevel = (p) => (isShape(p) ? p.levelShape : p.level) || null;
  function setLevel(p, v) { p[isShape(p) ? 'levelShape' : 'level'] = v; }
  function currentLevel(p) { return ownLevel(p) || weekLevel(weekInfo(p).week); }
  function kgFor(p, ex) {
    if (!ex.kg) return null;
    return p.weights[ex.id] != null ? p.weights[ex.id] : ex.kg[p.preset] != null ? ex.kg[p.preset] : ex.kg[0];
  }
  /* Что значит число: вес каждой гантели, одной гантели или груз на блоке. */
  function kgWhat(ex) {
    if (ex.tool && ex.tool.cable) return 'на блоке';
    if (ex.pair) return 'каждая гантель';
    return 'одна гантель';
  }
  const kgSpeech = (ex, kg) => VOICE.kgSpeech(ex, kg);
  const kgStep = (kg) => (kg < 5 ? 0.5 : kg < 20 ? 1 : 2.5);
  function doseText(ex, level, key) {
    const [s, r] = key ? planScheme(key, ex, level) : schemeFor(ex, level);
    const unit = ex.type === 'time' ? (r >= 60 ? fmtTime(r) : r + ' с') : String(r);
    return (s > 1 ? s + ' × ' : '') + unit + (ex.perSide ? ' / ст.' : '');
  }
  /* Основные тренировки заканчиваются заминкой (её можно пропустить). */
  const coolKey = (key) => TRACKS[keyTrack(key)].cool;
  const withCool = (key) => listFor(prof(), key).map((id) => [key, id])
    .concat(PROGRAM[key].extra ? [] : planList(coolKey(key), 0).map((id) => [coolKey(key), id]));
  function estimateMin(key, level) {
    let sec = 0;
    withCool(key).forEach(([k, id]) => {
      const ex = EX[id], [s, r, rest] = planScheme(k, ex, level);
      const cyc = ex.frames.reduce((a, f) => a + f.d, 0);
      const work = ex.type === 'time' ? r : (r * cyc) / (S.settings.tempo || 1);
      sec += s * work * (ex.perSide ? 2 : 1) + (s - 1) * rest + 20;
    });
    return Math.round(sec / 60);
  }

  /* ---------- фигурки на экране ---------- */
  let figures = [];
  function mountFigure(box, ex, opts, playing) {
    const f = new Figure(box, ex, Object.assign({ female: prof().preset === 1 }, opts));
    if (playing) f.play(); else f.render(ex.frames.slice(0, 2).reduce((a, x) => a + x.d, 0));
    figures.push(f);
    return f;
  }
  function clearFigures() { figures.forEach((f) => f.destroy()); figures = []; }

  /* ---------- навигация ---------- */
  let tab = 'home';
  function render() {
    clearFigures(); applyTheme();
    $app.innerHTML = '';
    const screen = tab === 'home' ? homeScreen() : tab === 'library' ? libraryScreen() : profileScreen();
    $app.appendChild(screen);
    $app.appendChild(navBar());
    window.scrollTo(0, 0);
  }
  function navBar() {
    const n = h(`<nav class="nav">
      <button data-t="home">${ICON.home}<span>Главная</span></button>
      <button data-t="library">${ICON.list}<span>Упражнения</span></button>
      <button data-t="profile">${ICON.user}<span>Профиль</span></button></nav>`);
    n.querySelectorAll('button').forEach((b) => {
      b.classList.toggle('on', b.dataset.t === tab);
      b.onclick = () => { if (tab !== b.dataset.t) { tab = b.dataset.t; render(); } };
    });
    return n;
  }

  /* ---------- главная ---------- */
  function homeScreen() {
    const p = prof(), wi = weekInfo(p), key = nextWorkout(p), W = PROGRAM[key], items = listFor(p, key), shape = isShape(p), cool = trackOf(p).cool;
    const level = currentLevel(p), rec = weekLevel(wi.week);
    const hour = new Date().getHours();
    const hello = hour < 5 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';

    const s = h(`<main class="screen">
      <div class="topbar">
        <div class="brand">${ballSvg()}Pickle Gym</div>
        <button class="chip" id="who"><span class="avatar">${esc(initial(p.name || 'Я'))}</span>${esc(p.name || 'Профиль')}</button>
      </div>
      ${canShape(p) ? `<div class="seg tracks" id="tracks" role="tablist"><span class="thumb"></span>
        ${Object.values(TRACKS).map((t) => `<button data-t="${t.id}" role="tab">${t.name}</button>`).join('')}</div>` : ''}
      <h1 class="hello">${hello}${p.name ? ', ' + esc(p.name) : ''}!</h1>
      <p class="sub">${esc(motivationLine(p, wi))}</p>
      ${progressCard(p, wi)}

      <section class="card hero">
        <div class="hero-figure" id="heroFig"></div>
        <div class="hero-body">
          <span class="tag">${shape ? 'Силуэт · тренировка' : 'Тренировка'} ${wLabel(key)}</span>
          <h2>${esc(W.title)}</h2>
          <div class="meta"><span><b>${items.length}</b> ${plural(items.length, 'упражнение', 'упражнения', 'упражнений')}</span><span>≈ <b id="est">${estimateMin(key, level)}</b> мин</span></div>
          <div class="seg" id="seg"><span class="thumb"></span>
            ${LEVEL_KEYS.map((k) => `<button data-l="${k}">${LEVELS[k]}</button>`).join('')}
          </div>
          <p class="seg-hint">На неделе ${wi.cycleWeek} рекомендуем: ${LEVELS[rec].toLowerCase()}</p>
          ${restWarning(p)}
          <button class="btn" id="start">${ICON.play}Начать тренировку</button>
        </div>
      </section>

      <h3 class="section-title">В тренировке</h3>
      <div class="ex-list" id="list"></div>
      <p class="seg-hint" style="margin-top:10px">В конце — заминка-растяжка, около ${PROGRAM[cool].minutes} минут. Если некогда, её можно пропустить.</p>
      ${shape ? swapNote(p, key) : testCard(p)}

      <h3 class="section-title">Быстрые занятия</h3>
      <div class="quick">${Object.keys(PROGRAM).filter((k) => PROGRAM[k].extra && keyTrack(k) === trackOf(p).id).map((k) => `
        <button class="quick-card" data-q="${k}"><div class="quick-fig" data-fig="${PROGRAM[k].list[0]}"></div>
          <div class="quick-body"><span class="quick-min">${ICON.clock}${PROGRAM[k].minutes} мин</span>
          <b>${esc(PROGRAM[k].title)}</b><small>${esc(PROGRAM[k].hint)}</small></div></button>`).join('')}
      </div>

      <h3 class="section-title">Дальше в программе</h3>
      <div class="next-list">
        ${upcoming(p, key).map((k, i) => `<button class="next-row" data-next="${k}">
          <div class="ex-thumb" data-fig="${listFor(p, k)[1] || listFor(p, k)[0]}"></div>
          <div><small>${i === 0 ? 'Следующая' : 'Потом'}</small><h3><span class="wbadge w${k}">${wLabel(k)}</span>${esc(PROGRAM[k].title)}</h3>
          <p>${PROGRAM[k].list.length} ${plural(PROGRAM[k].list.length, 'упражнение', 'упражнения', 'упражнений')} · ≈ ${estimateMin(k, level)} мин</p></div>
          ${ICON.chev}</button>`).join('')}
      </div>
    </main>`);

    const heroEx = EX[items[1] || items[0]];
    requestAnimationFrame(() => {
      mountFigure(s.querySelector('#heroFig'), heroEx, {}, true);
      s.querySelectorAll('[data-fig]').forEach((b) => mountFigure(b, EX[b.dataset.fig], {}, false));
    });

    const seg = s.querySelector('#seg');
    const setSeg = (lv) => {
      seg.querySelector('.thumb').style.transform = `translateX(${LEVEL_KEYS.indexOf(lv) * 100}%)`;
      seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.l === lv));
      s.querySelector('#est').textContent = estimateMin(key, lv);
      fillList(lv);
    };
    seg.querySelectorAll('button').forEach((b) => (b.onclick = () => {
      setLevel(p, b.dataset.l === rec ? null : b.dataset.l); save(); setSeg(b.dataset.l);
    }));
    const list = s.querySelector('#list');
    function fillList(lv) {
      figures.filter((f) => f.container.closest('#list')).forEach((f) => f.destroy());
      figures = figures.filter((f) => !f.container.closest('#list'));
      list.innerHTML = '';
      items.forEach((id) => list.appendChild(exRow(EX[id], lv, key)));
    }
    setSeg(level);
    s.querySelector('#start').onclick = () => startWorkout(key, currentLevel(p));
    s.querySelector('#who').onclick = () => { tab = 'profile'; render(); };
    s.querySelector('#how').onclick = shape ? howShape : howItWorks;
    const tr = s.querySelector('#tracks');
    if (tr) {
      tr.querySelector('.thumb').style.transform = `translateX(${shape ? 100 : 0}%)`;
      tr.querySelectorAll('button').forEach((b) => {
        b.classList.toggle('on', b.dataset.t === trackOf(p).id);
        b.setAttribute('aria-selected', String(b.dataset.t === trackOf(p).id));
        b.onclick = () => { if (b.dataset.t !== trackOf(p).id) { p.track = b.dataset.t; save(); render(); } };
      });
    }
    s.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => quickSheet(b.dataset.q)));
    s.querySelectorAll('[data-next]').forEach((b) => (b.onclick = () => quickSheet(b.dataset.next)));
    const tg = s.querySelector('#testGo'); if (tg) tg.onclick = testFlow;
    return s;
  }

  /* Какие упражнения сменятся на следующем круге. */
  function swapNote(p, key) {
    const rd = roundFor(p, key), now = planList(key, rd), next = planList(key, rd + 1);
    const sw = now.map((id, i) => [id, next[i]]).filter(([a, b]) => a !== b);
    if (!sw.length) return '';
    return `<details class="swap"><summary>${ICON.swap}На следующем круге сменятся ${sw.length} ${plural(sw.length, 'упражнение', 'упражнения', 'упражнений')}</summary>
      ${sw.map(([a, b]) => `<div><span>${esc(EX[a].name)}</span><b>${esc(EX[b].name)}</b></div>`).join('')}</details>`;
  }

  /* Быстрое занятие: список и старт */
  function quickSheet(k) {
    const Q = PROGRAM[k];
    const back = h('<div class="sheet-back"></div>');
    const sh = h(`<div class="sheet"><div class="grabber"></div>
      <h2>${esc(Q.title)}</h2><p class="sub" style="margin:4px 0 14px">${esc(Q.hint || 'Тренировка ' + wLabel(k))} · ≈ ${Q.minutes || estimateMin(k, 'normal')} мин</p>
      <div class="ex-list" id="ql"></div><div style="height:16px"></div>
      <button class="btn" id="qs">${ICON.play}Начать</button></div>`);
    document.body.append(back, sh);
    listFor(prof(), k).forEach((id) => sh.querySelector('#ql').appendChild(exRow(EX[id], 'normal', k)));
    const close = () => { sh.classList.add('closing'); back.classList.add('closing'); setTimeout(() => { sh.remove(); back.remove(); }, 280); };
    back.onclick = close; sheetSwipe(sh, back, close);
    sh.querySelector('#qs').onclick = () => { sh.remove(); back.remove(); startWorkout(k, 'normal'); };
  }

  /* ---------- мотивация ---------- */
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  function weekStreak(p) {
    const per = {};
    mainHist(p).forEach((e) => { const k = weekKey(e.date); per[k] = (per[k] || 0) + 1; });
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    let n = (per[weekKey(d)] || 0) >= 2 ? 1 : 0;
    for (;;) { d.setDate(d.getDate() - 7); if ((per[weekKey(d)] || 0) >= 2) n++; else break; }
    return n;
  }
  function motivationLine(p, wi) {
    const d = daysSince(p), name = p.name ? ', ' + p.name : '';
    if (d == null) return 'Первая тренировка — самый важный шаг. Начнём, когда будете готовы.';
    if (d >= 7) return `С возвращением${name}! Перерывы случаются, главное — вернуться.`;
    if (wi.inWeek >= 3) return isShape(p) ? 'Идеальная неделя: 3 тренировки. Дальше — отдых и лёгкие прогулки.' : 'Идеальная неделя: 3 тренировки. Дальше — игра и отдых.';
    if (wi.inWeek === 2) return 'Норма недели выполнена. Третья тренировка — по самочувствию.';
    return lastText(p);
  }
  /* Порядок следующих тренировок после текущей (A → B → C по кругу). */
  function upcoming(p, key) {
    const av = available(), i = av.indexOf(key);
    return av.slice(i + 1).concat(av.slice(0, i));
  }
  /* Карточка прогресса: кольцо недели, ключевые цифры, дни недели и 8 недель программы. */
  const WEEK_GOAL = 2;
  function progressCard(p, wi) {
    const n = mainHist(p).length, streak = weekStreak(p);
    const own = p.history.filter((e) => keyTrack(e.w) === trackOf(p).id);
    const mins = Math.round(own.reduce((a, e) => a + (e.dur || 0), 0) / 60);
    const hours = Math.round(mins / 6) / 10;
    const time = mins >= 60 ? [String(hours).replace('.', ','), hours % 1 ? 'часа' : plural(hours, 'час', 'часа', 'часов')] : [mins, plural(mins, 'минута', 'минуты', 'минут')];
    const R = 38, C = 2 * Math.PI * R, frac = Math.min(1, wi.inWeek / WEEK_GOAL);
    const met = wi.inWeek >= WEEK_GOAL;
    // дни текущей недели
    const mon = new Date(); mon.setHours(0, 0, 0, 0); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    const today = (new Date().getDay() + 6) % 7;
    const kinds = Array(7).fill('');
    p.history.forEach((e) => {
      const d = new Date(e.date), i = Math.floor((d - mon) / 864e5);
      if (i >= 0 && i < 7) kinds[i] = trackOf(p).order.includes(e.w) ? 'main' : kinds[i] || 'light';
    });
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d, i) =>
      `<div class="wday ${kinds[i]} ${i === today ? 'today' : ''} ${i > today ? 'future' : ''}"><span>${d}</span><i>${kinds[i] ? ICON.check : ''}</i></div>`).join('');
    // 8 недель программы
    const segs = Array.from({ length: 8 }, (_, w) => {
      const lv = weekLevel(w + 1), cur = w + 1 === wi.cycleWeek;
      const fill = w + 1 < wi.cycleWeek ? 1 : cur ? Math.min(1, wi.inWeek / WEEK_GOAL) : 0;
      return `<div class="seg8 ${lv} ${cur ? 'cur' : ''}"><i style="width:${Math.round(fill * 100)}%"></i></div>`;
    }).join('');
    const rec = weekLevel(wi.week);
    return `<section class="card progress">
      <div class="pr-top">
        <div class="ring ${met ? 'met' : ''}" role="img" aria-label="На этой неделе ${wi.inWeek} из ${WEEK_GOAL} тренировок">
          <svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="${R}" class="track"/>
            <circle cx="48" cy="48" r="${R}" class="bar" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - frac)).toFixed(1)}"/></svg>
          <div class="ring-c"><b>${wi.inWeek}<small>/${WEEK_GOAL}</small></b><span>${met ? 'норма ✓' : 'за неделю'}</span></div>
        </div>
        ${!own.length ? `<div class="pr-empty"><b>Цель: ${WEEK_GOAL} тренировки в неделю</b><span>После первой тренировки здесь появятся серия недель, число тренировок и время в зале.</span></div>` : `<div class="metrics">
          <div class="metric"><i class="mi coral">${ICON.flame}</i><div><b>${streak}</b><span>${plural(streak, 'неделя', 'недели', 'недель')} подряд</span></div></div>
          <div class="metric"><i class="mi lime">${ICON.dumbbell}</i><div><b>${n}</b><span>${plural(n, 'тренировка', 'тренировки', 'тренировок')}</span></div></div>
          <div class="metric"><i class="mi teal">${ICON.clock}</i><div><b>${time[0]}</b><span>${time[1]} в зале</span></div></div>
        </div>`}
      </div>
      <div class="wdays">${days}</div>
      <button class="program" id="how">
        <div class="pr-meta"><span>${ICON.layers}<em>${isShape(p) ? '«Силуэт»' : 'Программа'} · неделя <b>${wi.cycleWeek}</b> из 8</em></span><span class="lvl ${rec}">${LEVELS[rec].toLowerCase()} ${ICON.info}</span></div>
        <div class="segs">${segs}</div>
      </button>
    </section>`;
  }
  const TIPS = [
    'Привычка закрепляется в среднем за 2 месяца регулярных занятий, и один пропуск её не ломает.',
    'Мышцы растут во время отдыха. Сон 7–9 часов сегодня — тоже часть тренировки.',
    'Крепкие предплечья и плечи — лучшая защита от локтя теннисиста.',
    'Сильные ноги и ягодицы берегут колени при резких остановках на корте.',
    'Белок после тренировки помогает восстановлению: мясо, рыба, яйца, творог или тофу.',
    'Регулярность важнее рекордов: 3 спокойные тренировки в неделю дают больше, чем одна изнурительная.',
    'В жару потери воды больше, чем кажется. Выпейте пару стаканов в ближайший час.',
    'Каждая тренировка делает движения на корте увереннее: баланс и сила растут вместе.',
  ];
  const TIPS_SHAPE = [
    'Жир уходит со всего тела сразу, а упражнения решают, какая форма под ним останется.',
    'Мышцы растут во время отдыха. Сон 7–9 часов сегодня — тоже часть тренировки.',
    'Белок в каждом приёме пищи помогает сохранить мышцы: рыба, яйца, творог, тофу, курица.',
    'Главный ориентир — сантиметры и отражение, а не весы: мышцы плотнее жира.',
    'Добавляйте вес в мосте со скамьи понемногу. Именно рост нагрузки подтягивает ягодицы.',
    'Обычная ходьба в течение дня заметно помогает результату. Лестница вместо лифта тоже считается.',
    'Регулярность важнее усталости: 3 спокойные тренировки в неделю дают больше одной изнурительной.',
    'В жару потери воды больше, чем кажется. Выпейте пару стаканов в ближайший час.',
  ];
  const MILESTONES = {
    1: 'Первая тренировка позади! Самое трудное — начать, и вы это сделали.',
    3: 'Три тренировки! Тело уже запоминает новые движения.',
    5: 'Пять тренировок. Это уже не случайность, а начало привычки.',
    10: '10 тренировок! Мышцы и связки начали адаптироваться к нагрузке.',
    20: '20 тренировок. Привычка закрепляется, так держать.',
    30: '30 тренировок! Это уровень человека, который тренируется по-настоящему.',
    50: '50 тренировок. Впечатляющая регулярность.',
    100: '100 тренировок! Легендарный результат.',
  };
  function finishMessage(p, total, wasAway) {
    if (MILESTONES[total]) return { title: 'Новая веха', text: MILESTONES[total] };
    if (wasAway) return { title: 'С возвращением', text: 'Пропуск не ломает привычку, гораздо важнее вернуться. Вы вернулись.' };
    const inWeek = weekInfo(p).inWeek;
    if (inWeek === 3) return { title: 'Идеальная неделя', text: 'Три тренировки за неделю — ровно столько, сколько нужно. Теперь отдых' + (isShape(p) ? '.' : ' и игра.') };
    if (inWeek === 2) return { title: 'Норма недели', text: 'Две тренировки за неделю засчитаны. Неделя программы выполнена.' };
    return { title: 'Совет', text: pick(isShape(p) ? TIPS_SHAPE : TIPS) };
  }

  function daysSince(p) {
    const mh = mainHist(p);
    if (!mh.length) return null;
    const d0 = new Date(mh[0].date); d0.setHours(0, 0, 0, 0);
    const d1 = new Date(); d1.setHours(0, 0, 0, 0);
    return Math.round((d1 - d0) / 86400000);
  }
  function lastText(p) {
    const d = daysSince(p);
    if (d == null) return 'Первая тренировка впереди. Тренируйтесь в любые удобные дни.';
    if (d === 0) return 'Последняя тренировка: сегодня';
    if (d === 1) return 'Последняя тренировка: вчера';
    return `Последняя тренировка: ${d} ${plural(d, 'день', 'дня', 'дней')} назад`;
  }
  function restWarning(p) {
    // учитываем силовые обеих программ: ногам всё равно, в каком разделе была нагрузка
    const last = p.history.find((e) => isMain(e.w));
    if (!last) return '';
    const day = (x) => { const v = new Date(x); v.setHours(0, 0, 0, 0); return v; };
    const d = Math.round((day(Date.now()) - day(last.date)) / 86400000);
    if (d > 1) return '';
    const t = d === 0 ? 'Сегодня силовая уже была.' : 'Вчера была силовая.';
    return `<p class="warn">${t} Мышцам нужен день на восстановление, лучше сделать ${isShape(p) ? 'кардио в горку' : '10-минутку для рук'} или отдохнуть.</p>`;
  }
  /* Лист закрывается свайпом вниз: за верхний край или когда содержимое прокручено к началу. */
  function sheetSwipe(sh, back, close) {
    let y0 = null, dy = 0, t0 = 0, drag = false;
    sh.addEventListener('touchstart', (e) => {
      if (sh.scrollTop > 2 && !e.target.closest('.grabber')) return;
      y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); drag = false;
    }, { passive: true });
    sh.addEventListener('touchmove', (e) => {
      if (y0 == null) return;
      dy = e.touches[0].clientY - y0;
      if (!drag && dy < 6) { if (dy < 0) y0 = null; return; }
      drag = true;
      if (e.cancelable) e.preventDefault();
      sh.style.animation = 'none'; sh.style.transition = 'none';
      sh.style.transform = `translateY(${Math.max(0, dy)}px)`;
      back.style.opacity = String(Math.max(0.2, 1 - dy / 500));
    }, { passive: false });
    const end = () => {
      if (y0 == null) return;
      y0 = null;
      if (!drag) return;
      const fast = dy / Math.max(1, Date.now() - t0) > 0.6;
      if (dy > 110 || (fast && dy > 30)) { sh.style.animation = ''; sh.style.transition = ''; back.style.opacity = ''; close(); return; }
      sh.style.transition = 'transform .25s var(--ease)'; sh.style.transform = ''; back.style.opacity = '';
    };
    sh.addEventListener('touchend', end);
    sh.addEventListener('touchcancel', end);
  }

  function howShape() {
    const back = h('<div class="sheet-back"></div>');
    const sh = h(`<div class="sheet"><div class="grabber"></div>
      <h2>Как устроен «Силуэт»</h2>
      <ol class="steps">
        <li>Три тренировки идут по кругу: ягодицы и низ живота, линия бедра и талия, общий круг.</li>
        <li>В каждой есть короткий разогрев, силовая часть, пресс, кардио и растяжка.</li>
        <li>Главные упражнения постоянные, чтобы рос рабочий вес. Остальные чередуются на каждом круге.</li>
        <li>Оптимально 3 раза в неделю с днём отдыха между тренировками. Если в этот день был пиклбол, кардио в конце можно пропустить.</li>
        <li>Прогресс здесь свой и не смешивается с программой для пиклбола.</li>
      </ol>
      <h3 class="section-title">Чего ждать</h3>
      <p class="sub">Убрать жир только с живота или ног почти не получается, он уходит со всего тела. Поэтому объёмы уменьшают кардио и питание, а ягодицы и пресс подтягивает силовая часть. Первые изменения обычно заметны через 6–8 недель.</p>
      <h3 class="section-title">Уровень по неделям</h3>
      <div class="list">
        <div class="row"><span>Недели 1–2</span><span class="dose">Легко</span></div>
        <div class="row"><span>Недели 3–6</span><span class="dose">Нормально</span></div>
        <div class="row"><span>Неделя 7</span><span class="dose">Сложно</span></div>
        <div class="row"><span>Неделя 8, разгрузка</span><span class="dose">Легко</span></div>
      </div>
      <div style="height:18px"></div><button class="btn ghost" id="ok">Понятно</button></div>`);
    document.body.append(back, sh);
    const close = () => { sh.classList.add('closing'); back.classList.add('closing'); setTimeout(() => { sh.remove(); back.remove(); }, 280); };
    back.onclick = close; sh.querySelector('#ok').onclick = close;
    sheetSwipe(sh, back, close);
  }

  function howItWorks() {
    const back = h('<div class="sheet-back"></div>');
    const sh = h(`<div class="sheet"><div class="grabber"></div>
      <h2>Как устроена программа</h2>
      <ol class="steps">
        <li>Три тренировки A, B и C идут по кругу. Каждая нагружает всё тело, но с разным акцентом.</li>
        <li>Дни любые. Откройте приложение и нажмите «Начать»: следующая тренировка подставится сама.</li>
        <li>Оптимально 3 раза в неделю, между силовыми хотя бы день отдыха.</li>
        <li>Неделя программы засчитывается, если за календарную неделю было хотя бы 2 тренировки. Лишние тренировки не ускоряют рост нагрузки, а пропущенная неделя просто не засчитывается.</li>
        <li>Через 8 недель цикл начинается заново, с новыми рабочими весами.</li>
      </ol>
      <h3 class="section-title">Уровень по неделям</h3>
      <div class="list">
        <div class="row"><span>Недели 1–2</span><span class="dose">Легко</span></div>
        <div class="row"><span>Недели 3–6</span><span class="dose">Нормально</span></div>
        <div class="row"><span>Неделя 7</span><span class="dose">Сложно</span></div>
        <div class="row"><span>Неделя 8, разгрузка</span><span class="dose">Легко</span></div>
      </div>
      <div style="height:18px"></div><button class="btn ghost" id="ok">Понятно</button></div>`);
    document.body.append(back, sh);
    const close = () => { sh.classList.add('closing'); back.classList.add('closing'); setTimeout(() => { sh.remove(); back.remove(); }, 280); };
    back.onclick = close; sh.querySelector('#ok').onclick = close;
    sheetSwipe(sh, back, close);
  }

  function exRow(ex, level, key) {
    const r = h(`<button class="ex-row">
      <div class="ex-thumb"></div>
      <div><h3>${esc(ex.name)}</h3><p>${esc(ex.short)}</p></div>
      <span class="dose">${doseText(ex, level, key)}</span></button>`);
    requestAnimationFrame(() => mountFigure(r.querySelector('.ex-thumb'), ex, {}, false));
    r.onclick = () => openExercise(ex, level, null, key);
    return r;
  }

  /* ---------- библиотека ---------- */
  function libraryScreen() {
    const lv = currentLevel(prof());
    const s = h(`<main class="screen">
      <div class="topbar"><div class="brand">${ballSvg()}Упражнения</div></div>
      <p class="sub">Нажмите на упражнение, чтобы посмотреть технику в движении.</p>
      <div class="filters" id="flt"></div>
      <div id="groups"></div></main>`);
    const g = s.querySelector('#groups'), flt = s.querySelector('#flt');
    const groups = Object.keys(PROGRAM).filter((k) => keyTrack(k) === trackOf(prof()).id).map((k) => ({
      id: k, chip: PROGRAM[k].extra ? PROGRAM[k].title.split(' ')[0] : 'Тренировка ' + wLabel(k),
      title: (PROGRAM[k].extra ? '' : 'Тренировка ' + wLabel(k) + ' · ') + PROGRAM[k].title, items: planList(k).map((id) => [EX[id], k]) }))
      .concat(isShape(prof()) ? [] : [{ id: 'T', chip: 'Тест', title: 'Контрольный тест', items: TESTS.map((T) => [EX[T.ex]]) }]);
    let cur = 'all';
    flt.innerHTML = [['all', 'Все']].concat(groups.map((x) => [x.id, x.chip])).map(([id, t]) => `<button data-f="${id}">${esc(t)}</button>`).join('');
    function show(f) {
      cur = f;
      flt.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.f === f));
      figures.filter((x) => x.container.closest('#groups')).forEach((x) => x.destroy());
      figures = figures.filter((x) => !x.container.closest('#groups'));
      g.innerHTML = '';
      groups.filter((x) => f === 'all' || x.id === f).forEach((x) => {
        g.appendChild(h(`<h3 class="section-title">${esc(x.title)}<span class="count">${x.items.length}</span></h3>`));
        const list = h('<div class="ex-list"></div>');
        x.items.forEach(([ex, k]) => list.appendChild(exRow(ex, lv, k)));
        g.appendChild(list);
      });
    }
    flt.querySelectorAll('button').forEach((b) => (b.onclick = () => { if (b.dataset.f !== cur) { show(b.dataset.f); window.scrollTo({ top: 0, behavior: 'smooth' }); } }));
    show('all');
    return s;
  }

  /* ---------- лист «как делать» ---------- */
  /* Какие мышцы работают: схема спереди и со спины + подписи. */
  function musclesBlock(ex) {
    const n = muscleNames(ex);
    if (!n.main.length) return '';
    const chips = (l, cls) => `<div class="mchips ${cls}">${l.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`;
    return `<div class="muscles"><div class="mmap">${bodyMap(ex)}</div><div>
      <small>${ex.stretch ? 'Растягиваются' : 'Работают'}</small>${chips(n.main, 'main')}
      ${n.help.length ? `<small>${ex.stretch ? 'Также' : 'Помогают'}</small>${chips(n.help, 'help')}` : ''}</div></div>`;
  }

  function openExercise(ex, level, onClose, key) {
    const back = h('<div class="sheet-back"></div>');
    const sh = h(`<div class="sheet" role="dialog" aria-label="${esc(ex.name)}">
      <div class="grabber"></div>
      <div class="sheet-figure" id="sf">
        <div class="speed"><button data-s="0.5">0.5×</button><button data-s="1" class="on">1×</button></div>
      </div>
      <h2>${esc(ex.name)}</h2>
      <div class="meta"><span>${esc(ex.equip)}</span><span><b>${doseText(ex, level, key)}</b></span>${ex.perSide ? '<span>на каждую сторону</span>' : ''}${kgFor(prof(), ex) != null ? `<span><b>${kgFor(prof(), ex)} кг</b> ${kgWhat(ex)}</span>` : ''}</div>
      ${musclesBlock(ex)}
      <ol class="steps">${ex.cues.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
      <h3 class="section-title">Частые ошибки</h3>
      <div class="mistakes">${ex.mistakes.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
      <div style="height:18px"></div>
      <button class="btn ghost" id="ok">Понятно</button></div>`);
    document.body.append(back, sh);
    const f = new Figure(sh.querySelector('#sf'), ex, { female: prof().preset === 1 });
    f.play();
    sh.querySelectorAll('.speed button').forEach((b) => (b.onclick = () => {
      sh.querySelectorAll('.speed button').forEach((x) => x.classList.toggle('on', x === b));
      f.setSpeed(+b.dataset.s);
    }));
    const close = () => {
      sh.classList.add('closing'); back.classList.add('closing');
      setTimeout(() => { f.destroy(); sh.remove(); back.remove(); if (onClose) onClose(); }, 280);
    };
    back.onclick = close; sh.querySelector('#ok').onclick = close;
    sheetSwipe(sh, back, close);
  }

  /* ---------- плеер тренировки ---------- */
  let P = null;

  function startWorkout(key, level) {
    audioUnlock();
    const p = prof();
    const items = withCool(key).map(([k, id]) => {
      const ex = EX[id];
      const [sets, target, rest] = planScheme(k, ex, level);
      return { ex, sets, target, rest, status: 'todo', full: true, setsDone: 0, rates: [], cool: PROGRAM[k].cool && key !== k };
    });
    P = { key, level, items, i: 0, set: 1, side: 1, rep: 0, phase: 'ready', paused: false, started: Date.now(), timer: null, deadline: 0, remain: 0, fig: null, el: null, told: {}, warned: {} };
    keepAwake(true);
    buildPlayer();
    gotoReady(0, PROGRAM[key].extra ? 5 : 10);
  }

  function buildPlayer() {
    const el = h(`<div class="player">
      <div class="p-top">
        <button class="icon-btn" id="pClose" aria-label="Закрыть">${ICON.close}</button>
        <div class="p-progress" id="pProg">${P.items.map(() => '<i></i>').join('')}</div>
      </div>
      <div class="p-stage">
        <div class="p-figure" id="pFig">
          <button class="icon-btn help" id="pHelp" aria-label="Как делать">${ICON.help}</button>
          <span class="p-phase" id="pPhase"></span>
          <button class="p-map" id="pMap" aria-label="Какие мышцы работают"></button>
        </div>
        <div class="p-name" id="pName"></div>
        <div class="p-sub" id="pSub"></div>
        <div class="p-counter">
          <div class="ring" id="pRing">
            <svg viewBox="0 0 108 108"><circle class="bg" cx="54" cy="54" r="46"/><circle class="fg" id="pArc" cx="54" cy="54" r="46" stroke-dasharray="289" stroke-dashoffset="289"/></svg>
            <div class="val"><div><b id="pVal">0</b><small id="pUnit"></small></div></div>
          </div>
          <div class="p-side">
            <div class="weight" id="pW"><button id="wMinus" aria-label="Меньше">−</button><span id="wVal"></span><button id="wPlus" aria-label="Больше">+</button></div>
            <div class="rate" id="pRate"></div>
            <div class="p-note" id="pNote"></div>
          </div>
        </div>
      </div>
      <div class="p-controls">
        <button class="icon-btn" id="pPrev" aria-label="Назад">${ICON.prev}</button>
        <button class="btn" id="pMain"></button>
        <button class="icon-btn" id="pNext" aria-label="Пропустить">${ICON.next}</button>
      </div>
      <div class="p-extra" id="pExtra"></div>
    </div>`);
    document.body.appendChild(el);
    P.el = el;
    const $ = (id) => el.querySelector('#' + id);
    $('pClose').onclick = confirmExit;
    $('pMap').onclick = () => $('pHelp').click();
    $('pHelp').onclick = () => {
      const was = P.paused; setPaused(true);
      openExercise(P.items[P.i].ex, P.level, () => { if (!was) setPaused(false); }, P.key);
    };
    $('pPrev').onclick = () => { if (P.i > 0) { P.items[P.i].status = P.items[P.i].status === 'done' ? 'done' : 'todo'; gotoReady(P.i - 1, 15); } };
    $('pNext').onclick = () => { const it = P.items[P.i]; if (it.status !== 'done') it.status = 'skip'; advance(); };
    $('wMinus').onclick = () => changeKg(-1);
    $('wPlus').onclick = () => changeKg(1);
  }

  const q = (id) => P.el.querySelector('#' + id);

  function setFigure(ex) {
    if (P.fig && P.fig.ex === ex) return;
    if (P.fig) P.fig.destroy();
    P.fig = new Figure(q('pFig'), ex, { female: prof().preset === 1, speed: S.settings.tempo || 1 });
    q('pMap').innerHTML = (ex.muscles || []).length ? bodyMap(ex) : '';
    q('pMap').style.display = (ex.muscles || []).length ? '' : 'none';
    P.fig.svg.style.animation = 'screenIn .4s var(--ease) both';
  }

  function updateProgress() {
    q('pProg').querySelectorAll('i').forEach((b, k) => {
      const it = P.items[k];
      b.className = it.status === 'done' ? 'done' : it.status === 'skip' ? 'skip' : k === P.i ? 'cur' : '';
      if (k === P.i && it.status !== 'done') b.style.setProperty('--p', (it.setsDone / it.sets).toFixed(2));
    });
  }

  function setRing(frac, val, unit, rest) {
    q('pArc').style.strokeDashoffset = (289 * (1 - Math.max(0, Math.min(1, frac)))).toFixed(1);
    q('pRing').classList.toggle('rest', !!rest);
    const v = q('pVal');
    if (v.textContent !== String(val)) { v.textContent = val; v.classList.remove('bump'); void v.offsetWidth; v.classList.add('bump'); }
    q('pUnit').textContent = unit;
  }

  function weightUI() {
    const it = P.items[P.i], p = prof(), kg = kgFor(p, it.ex);
    q('pW').style.display = kg == null ? 'none' : '';
    if (kg != null) q('wVal').innerHTML = `${kg} <small>кг</small><em>${kgWhat(it.ex)}</em>`;
  }
  function changeKg(dir) {
    const it = P.items[P.i], p = prof();
    let kg = kgFor(p, it.ex);
    kg = Math.max(0, +(kg + dir * kgStep(dir > 0 ? kg : kg - 0.01)).toFixed(1));
    p.weights[it.ex.id] = kg; p.streak[it.ex.id] = 0; save();
    weightUI(); renderNote();
  }
  function renderNote() {
    const it = P.items[P.i], p = prof();
    let t = '';
    if (P.phase === 'ready' && (p.streak[it.ex.id] || 0) >= 2 && kgFor(p, it.ex) != null) t = 'Последние разы всё получилось. Можно добавить немного веса.';
    else if (P.phase === 'work' && it.ex.type === 'reps') t = 'Двигайтесь в темпе фигурки. Счёт идёт сам.';
    else if (P.phase === 'work') t = it.ex.machine || it.ex.cycle && !it.ex.stretch ? 'Держите ровный темп до конца отсчёта.' : 'Держите положение до конца отсчёта.';
    else if (P.phase === 'rest') t = it.ex.easyRest ? 'Крутите педали медленно, не останавливайтесь.' : 'Подышите, выпейте воды.';
    else if (P.phase === 'switch') t = 'Поменяйте сторону.';
    q('pNote').textContent = t;
  }

  function subText() {
    const it = P.items[P.i];
    const parts = [];
    if (it.sets > 1) parts.push(`${P.phase === 'rest' ? 'Далее: подход' : 'Подход'} <b>${Math.min(P.set, it.sets)}</b> из ${it.sets}`);
    parts.push(it.ex.type === 'time' ? `<b>${it.target >= 60 ? fmtTime(it.target) : it.target + ' с'}</b>` : `<b>${it.target}</b> ${plural(it.target, 'повтор', 'повтора', 'повторов')}`);
    if (it.ex.perSide) parts.push(P.side === 1 ? 'правая сторона' : 'левая сторона');
    return parts.map((x) => `<span>${x}</span>`).join('');
  }

  function stopTimer() { clearInterval(P.timer); P.timer = null; }
  function runTimer(sec, onTick, onEnd) {
    stopTimer();
    P.remain = sec; P.deadline = performance.now() + sec * 1000; P.onTick = onTick; P.onEnd = onEnd; P.lastWhole = Math.ceil(sec);
    const step = () => {
      if (P.paused) return;
      const left = (P.deadline - performance.now()) / 1000;
      P.remain = left;
      const whole = Math.ceil(left);
      if (whole !== P.lastWhole) {
        P.lastWhole = whole;
        if (whole <= 3 && whole > 0) { beep(660, 0.08); }
      }
      onTick(left);
      if (left <= 0) { stopTimer(); onEnd(); }
    };
    P.timer = setInterval(step, 100);
    step();
  }

  function setPaused(on) {
    if (!P) return;
    P.paused = on;
    if (on) { if (P.fig) P.fig.pause(); }
    else {
      P.deadline = performance.now() + P.remain * 1000;
      if (P.fig) P.fig.play();
    }
    mainButton();
  }

  function mainButton() {
    const b = q('pMain'), ex = q('pExtra');
    ex.innerHTML = '';
    if (P.paused) { b.innerHTML = ICON.play + 'Продолжить'; b.onclick = () => setPaused(false); return; }
    if (P.phase === 'ready') {
      b.textContent = 'Начать сейчас'; b.onclick = () => startWork();
      ex.appendChild(btnSmall('Пауза', () => setPaused(true)));
      ex.appendChild(btnSmall('Как делать', () => q('pHelp').click()));
    } else if (P.phase === 'work') {
      const it = P.items[P.i];
      if (it.ex.type === 'reps') { b.innerHTML = ICON.check + 'Подход выполнен'; b.onclick = () => endWork(true); }
      else { b.textContent = 'Завершить подход'; b.onclick = () => endWork(true); }
      ex.appendChild(btnSmall('Пауза', () => setPaused(true)));
    } else if (P.phase === 'rest') {
      b.textContent = P.items[P.i].ex.easyRest ? 'Дальше' : 'Пропустить отдых'; b.onclick = () => { stopTimer(); P.onEnd(); };
      ex.appendChild(btnSmall('Пауза', () => setPaused(true)));
      ex.appendChild(btnSmall('+15 секунд', () => { P.deadline += 15000; P.restTotal += 15; }));
    } else if (P.phase === 'switch') {
      b.textContent = 'Готов'; b.onclick = () => { stopTimer(); P.onEnd(); };
      ex.appendChild(btnSmall('Пауза', () => setPaused(true)));
    }
  }
  const btnSmall = (t, fn) => { const x = h(`<button class="btn ghost small">${t}</button>`); x.onclick = fn; return x; };

  function phaseLabel(text, rest) { const e = q('pPhase'); e.textContent = text; e.classList.toggle('rest', !!rest); }

  /* Подготовка к упражнению */
  function gotoReady(i, sec) {
    stopTimer();
    P.i = i; P.set = 1; P.side = 1; P.rep = 0; P.phase = 'ready'; P.paused = false;
    const it = P.items[i];
    it.setsDone = it.status === 'done' ? it.sets : 0;
    if (it.status !== 'done') it.status = 'todo';
    setFigure(it.ex); P.fig.onCycle = null; P.fig.restart(); P.fig.play();
    q('pName').textContent = it.ex.name;
    q('pSub').innerHTML = subText();
    phaseLabel(it.cool ? 'Заминка' : i === 0 ? 'Приготовьтесь' : 'Далее');
    weightUI(); renderNote(); updateProgress(); mainButton();
    const kg = kgFor(prof(), it.ex);
    const VP = VOICE.P;
    const coolStart = it.cool && i > 0 && !P.items[i - 1].cool;
    const text = [coolStart ? 'Заминка' : i === 0 ? '' : VP.next, VP.name(it.ex), it.sets > 1 ? VP.sets(it.sets) : '', kg ? kgSpeech(it.ex, kg) : ''];
    if (S.settings.voice && S.settings.explain && !P.told[it.ex.id]) {
      P.told[it.ex.id] = true;
      text.push(VP.how(it.ex));
      // нет пауз внутри упражнения: ошибки называем сразу
      // растяжка: смена стороны короткая (5 с), поэтому ошибки называем сразу
      if (it.sets === 1 && (!it.ex.perSide || it.ex.stretch)) { text.push(mistakesText(it.ex)); P.warned[it.ex.id] = true; }
      sec = Math.max(sec, Math.ceil(sayLength(text)) + 3);
    }
    say(text);
    runTimer(sec, (left) => setRing(left / sec, Math.ceil(left), 'сек'), () => startWork());
  }

  const mistakesText = (ex) => VOICE.P.mistakes(ex);
  /* В первой паузе упражнения (отдых или смена стороны) напоминаем об ошибках. */
  function warnOnce(prefix) {
    const it = P.items[P.i];
    if (S.settings.explain && !P.warned[it.ex.id]) { P.warned[it.ex.id] = true; say([prefix, mistakesText(it.ex)]); return; }
    say(prefix);
  }

  /* Работа: повторы считаются по циклу анимации, время — таймером */
  /* Оценка подхода: «легко / нормально / тяжело». По ней в конце тренировки подбирается вес. */
  function askRate(idx, setNo) {
    const it = P.items[idx], box = q('pRate');
    if (kgFor(prof(), it.ex) == null) { box.innerHTML = ''; return; }
    const title = idx === P.i ? 'Как прошёл подход?' : `Как прошёл последний подход: ${esc(it.ex.name)}?`;
    box.innerHTML = `<small>${title}</small><div>${['Легко', 'Норм', 'Тяжело'].map((t, k) =>
      `<button data-r="${k}"${it.rates[setNo - 1] === k ? ' class="on"' : ''}>${t}</button>`).join('')}</div>`;
    box.querySelectorAll('button').forEach((b) => (b.onclick = () => {
      it.rates[setNo - 1] = +b.dataset.r;
      box.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
      buzz(10);
    }));
  }
  /* Новый вес по оценкам: всё «легко» и все повторы сделаны — шаг вверх,
   * половина и больше «тяжело» — шаг вниз. */
  function weightDecision(p, it) {
    const kg = kgFor(p, it.ex), r = it.rates.filter((x) => x != null);
    if (kg == null || !r.length || it.status !== 'done') return null;
    const hard = r.filter((x) => x === 2).length, easy = r.filter((x) => x === 0).length;
    let next = kg;
    if (hard * 2 >= r.length) next = Math.max(kgStep(kg - 0.01), +(kg - kgStep(kg - 0.01)).toFixed(1));
    else if (easy === r.length && it.full) next = +(kg + kgStep(kg)).toFixed(1);
    return next === kg ? null : { ex: it.ex, from: kg, to: next };
  }

  function startWork() {
    stopTimer();
    if (q('pRate')) q('pRate').innerHTML = '';
    const it = P.items[P.i];
    P.phase = 'work'; P.rep = 0; P.paused = false;
    phaseLabel(it.ex.perSide ? (P.side === 1 ? 'Правая сторона' : 'Левая сторона') : 'Работаем');
    q('pSub').innerHTML = subText(); renderNote(); mainButton();
    beep(990, 0.18); buzz(40);
    P.fig.restart(); P.fig.play();
    if (it.ex.type === 'reps') {
      setRing(0, 0, 'из ' + it.target);
      P.fig.onCycle = () => {
        if (P.phase !== 'work') return;
        P.rep++;
        setRing(P.rep / it.target, P.rep, 'из ' + it.target);
        beep(880, 0.07); buzz(15);
        if (S.settings.countVoice) say(String(P.rep));
        if (P.rep >= it.target) endWork(false);
      };
    } else {
      P.fig.onCycle = null;
      const T = it.target;
      runTimer(T, (left) => setRing(1 - left / T, Math.ceil(left), 'сек'), () => endWork(false));
    }
  }

  function endWork(early) {
    stopTimer();
    const it = P.items[P.i];
    P.fig.onCycle = null;
    if (early && it.ex.type === 'reps' && P.rep < it.target) it.full = false;
    beep(1180, 0.22); buzz([30, 60, 30]);
    if (it.ex.perSide && P.side === 1) {
      P.side = 2; P.phase = 'switch'; P.fig.onCycle = null;
      phaseLabel('Смена стороны', true); renderNote(); mainButton();
      const sw = it.ex.stretch ? 5 : S.settings.explain && !P.warned[it.ex.id] ? 15 : 10;
      warnOnce(VOICE.P.switchSide);
      runTimer(sw, (left) => setRing(left / sw, Math.ceil(left), 'сек', true), () => startWork());
      return;
    }
    it.setsDone = P.set; updateProgress();
    const rateIdx = P.i, rateSet = P.set;
    if (P.set < it.sets) {
      P.set++; P.side = 1;
      rest(it.rest, () => startWork());
      askRate(rateIdx, rateSet);
    } else {
      it.status = 'done';
      const p = prof();
      if (it.ex.type === 'reps') { p.streak[it.ex.id] = it.full ? (p.streak[it.ex.id] || 0) + 1 : 0; save(); }
      advance();
      if (P && P.phase === 'ready') askRate(rateIdx, rateSet);
    }
  }

  function rest(sec, then) {
    P.phase = 'rest'; P.restTotal = sec; // фигурка продолжает показывать движение
    const easy = P.items[P.i].ex.easyRest; // интервалы: в паузе не стоим, а крутим медленно
    phaseLabel(easy ? 'Медленно' : 'Отдых', true);
    if (easy) P.fig.setSpeed(0.5 * (S.settings.tempo || 1));
    q('pSub').innerHTML = subText(); renderNote(); mainButton();
    warnOnce(easy ? VOICE.P.slow : VOICE.P.rest(sec));
    runTimer(sec, (left) => setRing(left / P.restTotal, Math.ceil(left), easy ? 'медленно' : 'отдых', true), () => { if (easy && P.fig) P.fig.setSpeed(S.settings.tempo || 1); then(); });
  }

  function advance() {
    stopTimer();
    const next = P.items.findIndex((it, k) => k > P.i && it.status === 'todo');
    if (next === -1) return finish();
    const restSec = Math.max(15, P.items[P.i].rest || 15);
    gotoReady(next, restSec);
  }

  function confirmExit() {
    setPaused(true);
    const back = h('<div class="sheet-back"></div>');
    const sh = h(`<div class="sheet"><div class="grabber"></div>
      <h2>Закончить тренировку?</h2><p class="sub" style="margin:6px 0 18px">Выполненные упражнения сохранятся в истории.</p>
      <div style="display:grid;gap:10px"><button class="btn" id="c1">Продолжить тренировку</button>
      <button class="btn ghost" id="c2">Сохранить и выйти</button>
      <button class="btn ghost" id="c3">Выйти без сохранения</button></div></div>`);
    document.body.append(back, sh);
    const close = () => { sh.remove(); back.remove(); };
    const resume = () => { close(); setPaused(false); };
    back.onclick = sh.querySelector('#c1').onclick = resume;
    sheetSwipe(sh, back, () => { sh.classList.add('closing'); back.classList.add('closing'); setTimeout(resume, 280); });
    sh.querySelector('#c2').onclick = () => { close(); finish(); };
    sh.querySelector('#c3').onclick = () => { close(); teardown(); render(); };
  }

  function teardown() {
    stopTimer();
    if (P.fig) P.fig.destroy();
    P.el.remove(); keepAwake(false);
    stopVoice();
    P = null;
  }

  /* ---------- финал ---------- */
  function finish() {
    stopTimer();
    const done = P.items.filter((x) => x.status === 'done').length;
    const sets = P.items.reduce((a, x) => a + x.setsDone, 0);
    const dur = Math.round((Date.now() - P.started) / 1000);
    const entry = { date: new Date().toISOString(), w: P.key, level: P.level, dur, done, total: P.items.length, sets, feel: null };
    const p = prof();
    const changes = P.items.map((it) => weightDecision(p, it)).filter(Boolean);
    changes.forEach((c) => { p.weights[c.ex.id] = c.to; p.streak[c.ex.id] = 0; });
    teardown();
    const wasAway = (daysSince(p) || 0) >= 7;
    if (done > 0) { p.history.unshift(entry); save(); }
    const name = p.name || '';
    const praise = pick(['Отличная работа', 'Так держать', 'Мощно', 'Вы молодец']);
    const extra = PROGRAM[entry.w].extra;
    const msg = done > 0 && extra ? (entry.w === 'W'
      ? { title: 'Можно на корт', text: 'Тело разогрето, суставы готовы. Хорошей игры!' }
      : { title: 'Быстрое занятие', text: keyTrack(entry.w) === 'shape' ? 'Каждое короткое занятие приближает результат. Главное — регулярность.' : 'Такие 10 минут в игровые дни — лучшая профилактика локтя и плеча.' })
      : done > 0 ? finishMessage(p, mainHist(p).length, wasAway) : { title: 'Ничего страшного', text: 'Сегодня не получилось — бывает. Попробуйте в следующий раз начать с уровня «легко».' };
    // нейроголос не знает имён: хвалим без имени
    say(neuralOn() ? [praise + '!', VOICE.P.done] : `${praise}${name ? ', ' + name : ''}! Тренировка завершена.`);
    const s = h(`<div class="player"><div class="finish">
      <div class="medal">${ICON.check}</div>
      <h1 class="hello">${praise}${name ? ', ' + esc(name) : ''}!</h1>
      <p class="sub">${PROGRAM[entry.w].extra ? esc(PROGRAM[entry.w].title) : 'Тренировка ' + wLabel(entry.w) + ' · ' + LEVELS[entry.level].toLowerCase()}</p>
      <div class="stats">
        <div class="stat"><i class="mi teal">${ICON.clock}</i><b>${fmtTime(dur)}</b><span>время</span></div>
        <div class="stat"><i class="mi lime">${ICON.dumbbell}</i><b>${done}/${entry.total}</b><span>упражнений</span></div>
        <div class="stat"><i class="mi coral">${ICON.layers}</i><b>${sets}</b><span>подходов</span></div>
      </div>
      <div class="cheer"><b>${esc(msg.title)}</b><p>${esc(msg.text)}</p></div>
      ${changes.length ? `<div class="wchanges"><b>Вес на следующий раз</b>${changes.map((c) =>
        `<div><span>${esc(c.ex.name)}</span><span>${c.from} → <b class="${c.to > c.from ? 'up' : 'down'}">${c.to} кг</b></span></div>`).join('')}
        <small>Подобрано по вашим оценкам подходов. Поменять можно в любой момент кнопками − и +.</small></div>` : ''}
      <p class="sub">Как ощущения?</p>
      <div class="feel">${['Легко', 'Нормально', 'Тяжело'].map((t, k) => `<button data-f="${k}">${t}</button>`).join('')}</div>
      <p class="p-note" id="advice" style="min-height:20px;margin-bottom:12px"></p>
      <button class="btn" id="saveBtn">Готово</button></div></div>`);
    document.body.appendChild(s);
    confetti();
    s.querySelectorAll('.feel button').forEach((b) => (b.onclick = () => {
      s.querySelectorAll('.feel button').forEach((x) => x.classList.toggle('on', x === b));
      entry.feel = +b.dataset.f;
      s.querySelector('#advice').textContent = entry.feel === 0 ? 'В следующий раз можно выбрать уровень посложнее или добавить вес.'
        : entry.feel === 2 ? 'Если так будет и дальше, попробуйте уровень полегче.' : 'Отлично, так и держим.';
    }));
    s.querySelector('#saveBtn').onclick = () => { save(); s.remove(); tab = 'home'; render(); };
  }

  function confetti() {
    const c = h('<div class="confetti"></div>');
    const colors = isShape(prof()) ? ['#ff9ed2', '#b9a3ff', '#ffd0a8', '#fff2f8'] : ['#d4ff3a', '#3ee6c4', '#ff7a59', '#eef1f7'];
    for (let i = 0; i < 60; i++) {
      const b = document.createElement('i');
      b.style.left = Math.random() * 100 + '%';
      b.style.background = colors[i % colors.length];
      b.style.animationDuration = 1.6 + Math.random() * 1.6 + 's';
      b.style.animationDelay = Math.random() * 0.4 + 's';
      c.appendChild(b);
    }
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3800);
  }

  /* ---------- профиль ---------- */
  /* ---------- контрольный тест раз в 8 недель ---------- */
  const TESTS = [
    { id: 'plank', ex: 'plank', kind: 'hold', unit: 'с', title: 'Планка: на сколько хватит',
      hint: 'Ровная линия от головы до пяток. Нажмите «Стоп», когда таз начнёт провисать или подниматься.' },
    { id: 'squat', ex: 'airsquat', kind: 'timed', sec: 60, unit: 'раз', title: 'Приседания за 60 секунд',
      hint: 'Полная амплитуда: бёдра до параллели, вверху выпрямиться. Считайте повторы сами, после сигнала введите число.' },
    { id: 'pushup', ex: 'pushup', kind: 'max', unit: 'раз', title: 'Отжимания до отказа',
      hint: 'Без остановок, корпус ровный. Можно с колен, но в следующий раз так же. Введите, сколько получилось.' },
    { id: 'calf', ex: 'calfraise', kind: 'max2', unit: 'раз', title: 'Подъём на носок на одной ноге',
      hint: 'Полная амплитуда, темп: секунда вверх, секунда вниз. До отказа на каждой ноге, рукой держитесь за опору.' },
  ];
  const TEST_EVERY = 56; // дней
  function testDue(p) {
    const t = p.tests || [];
    if (!t.length) return 'first';
    const days = Math.floor((Date.now() - new Date(t[0].date)) / 86400000);
    return days >= TEST_EVERY ? 'repeat' : null;
  }
  function testCard(p) {
    const due = testDue(p);
    if (!due) return '';
    return `<button class="test-card" id="testGo"><span class="quick-min">≈ 10 мин</span>
      <b>${due === 'first' ? 'Контрольный тест' : 'Пора повторить контрольный тест'}</b>
      <small>${due === 'first' ? 'Четыре коротких теста покажут стартовый уровень. Через 8 недель повторим и сравним.' : 'Прошло 8 недель. Сравним с прошлым результатом.'}</small></button>`;
  }
  const fmtVal = (id, v) => (v == null ? '—' : id === 'plank' ? fmtTime(v) : String(v));
  function testRows(cur, prev) {
    const row = (label, id, a, b) => {
      const d = a != null && b != null ? a - b : null;
      const delta = d == null || d === 0 ? '' : `<em class="${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${id === 'plank' ? fmtTime(Math.abs(d)) : Math.abs(d)}</em>`;
      return `<div class="row"><span>${label}</span><span class="dose">${fmtVal(id, a)} ${delta}</span></div>`;
    };
    prev = prev || {};
    return row('Планка', 'plank', cur.plank, prev.plank) + row('Приседания за минуту', 'squat', cur.squat, prev.squat) +
      row('Отжимания', 'pushup', cur.pushup, prev.pushup) +
      row('Носок, правая', 'calfR', cur.calfR, prev.calfR) + row('Носок, левая', 'calfL', cur.calfL, prev.calfL);
  }

  function testFlow() {
    audioUnlock(); keepAwake(true);
    const p = prof(), res = { date: new Date().toISOString() };
    let k = 0, fig = null, timer = null;
    const el = h(`<div class="player test">
      <div class="p-top">
        <button class="icon-btn" id="tClose" aria-label="Закрыть">${ICON.close}</button>
        <div class="p-progress" id="tProg">${TESTS.map(() => '<i></i>').join('')}</div>
      </div>
      <div class="p-stage">
        <div class="p-figure" id="tFig"><span class="p-phase" id="tPhase"></span></div>
        <div class="p-name" id="tName"></div>
        <p class="sub" id="tHint" style="margin:6px 0 0"></p>
        <div class="t-ctrl" id="tCtrl"></div>
      </div>
    </div>`);
    document.body.appendChild(el);
    const $ = (id) => el.querySelector('#' + id);
    const stop = () => { clearInterval(timer); timer = null; };
    const close = () => { stop(); if (fig) fig.destroy(); el.remove(); keepAwake(false); try { speechSynthesis.cancel(); } catch (e) { /* */ } };
    $('tClose').onclick = () => { close(); render(); };
    const stepper = (id, label) => `<div class="t-step"><span>${label}</span><div><button data-d="-1" data-for="${id}">−</button>
      <input id="${id}" type="number" inputmode="numeric" min="0" value="0"><button data-d="1" data-for="${id}">+</button></div></div>`;
    const bindSteppers = () => el.querySelectorAll('[data-for]').forEach((b) => (b.onclick = () => {
      const i = $(b.dataset.for); i.value = Math.max(0, (+i.value || 0) + +b.dataset.d);
    }));
    const next = () => { stop(); k++; if (k < TESTS.length) show(); else done(); };

    function show() {
      const T = TESTS[k], ex = EX[T.ex];
      $('tProg').querySelectorAll('i').forEach((b, i) => (b.className = i < k ? 'done' : i === k ? 'cur' : ''));
      if (fig) fig.destroy();
      fig = new Figure($('tFig'), ex, { female: p.preset === 1 }); fig.play();
      $('tPhase').textContent = `Тест ${k + 1} из ${TESTS.length}`;
      $('tName').textContent = T.title;
      $('tHint').textContent = T.hint;
      say([T.title, T.hint]);
      const c = $('tCtrl');
      if (T.kind === 'hold') {
        c.innerHTML = `<div class="t-big" id="tVal">0:00</div><button class="btn" id="tGo">Старт</button>`;
        let t0 = 0, running = false;
        $('tGo').onclick = () => {
          if (!running) {
            running = true; t0 = performance.now(); beep(990, 0.18); say('Старт');
            $('tGo').textContent = 'Стоп';
            timer = setInterval(() => { $('tVal').textContent = fmtTime(Math.floor((performance.now() - t0) / 1000)); }, 200);
          } else {
            stop(); running = false; res.plank = Math.floor((performance.now() - t0) / 1000);
            beep(1180, 0.22); say('Стоп');
            c.innerHTML = `<div class="t-big">${fmtTime(res.plank)}</div><button class="btn" id="tNext">Дальше</button>`;
            $('tNext').onclick = next;
          }
        };
      } else if (T.kind === 'timed') {
        c.innerHTML = `<div class="t-big" id="tVal">${T.sec}</div><button class="btn" id="tGo">Старт</button>`;
        $('tGo').onclick = () => {
          const end = performance.now() + T.sec * 1000; let last = T.sec;
          beep(990, 0.18); say('Старт');
          $('tGo').disabled = true; $('tGo').textContent = 'Приседайте…';
          timer = setInterval(() => {
            const left = Math.max(0, Math.ceil((end - performance.now()) / 1000));
            if (left !== last) { last = left; $('tVal').textContent = left; if (left <= 3 && left > 0) beep(660, 0.08); }
            if (left <= 0) {
              stop(); beep(1180, 0.3); say('Время вышло');
              c.innerHTML = stepper('vSquat', 'Сколько получилось?') + '<button class="btn" id="tNext">Дальше</button>';
              bindSteppers();
              $('tNext').onclick = () => { res.squat = +$('vSquat').value || 0; next(); };
            }
          }, 100);
        };
      } else if (T.kind === 'max') {
        c.innerHTML = stepper('vPush', 'Сколько получилось?') + '<button class="btn" id="tNext">Дальше</button>';
        bindSteppers();
        $('tNext').onclick = () => { res.pushup = +$('vPush').value || 0; next(); };
      } else {
        c.innerHTML = stepper('vR', 'Правая нога') + stepper('vL', 'Левая нога') + '<button class="btn" id="tNext">Готово</button>';
        bindSteppers();
        $('tNext').onclick = () => { res.calfR = +$('vR').value || 0; res.calfL = +$('vL').value || 0; next(); };
      }
      const skip = h('<button class="btn ghost small t-skip">Пропустить тест</button>');
      skip.onclick = next; c.appendChild(skip);
    }

    function done() {
      const prev = (p.tests || [])[0];
      p.tests = [res].concat(p.tests || []); save();
      if (fig) fig.destroy(); fig = null;
      say('Тест завершён. Результаты сохранены.');
      el.querySelector('.p-stage').innerHTML = `<div class="finish" style="padding-top:10px">
        <div class="medal">${ICON.check}</div>
        <h1 class="hello">Тест пройден</h1>
        <p class="sub">${prev ? 'Сравнение с прошлым тестом' : 'Это ваша точка отсчёта. Через 8 недель повторим и сравним.'}</p>
        <div class="list" style="margin:16px 0">${testRows(res, prev)}</div>
        <button class="btn" id="tDone">Готово</button></div>`;
      el.querySelector('.p-top').style.visibility = 'hidden';
      $('tDone').onclick = () => { close(); tab = 'home'; render(); };
    }
    show();
  }

  function profileScreen() {
    const p = prof();
    const hist = p.history.slice(0, 30).map((e) => {
      const main = isMain(e.w), tr = keyTrack(e.w) === 'shape' ? 'Силуэт · ' : '';
      const d = new Date(e.date);
      const feel = e.feel == null ? '' : ' · ' + ['легко', 'нормально', 'тяжело'][e.feel];
      return `<div class="row hist"><span class="wbadge w${e.w}">${main ? wLabel(e.w) : ''}</span><div class="l"><b>${tr}${main ? (tr ? 'тренировка ' : 'Тренировка ') + wLabel(e.w) : esc((PROGRAM[e.w] || {}).title || e.w)}</b><small>${d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })} · ${fmtTime(e.dur)} · ${LEVELS[e.level].toLowerCase()}${feel}</small></div><span class="dose">${e.done}/${e.total}</span></div>`;
    }).join('');
    const s = h(`<main class="screen">
      <div class="topbar"><div class="brand">${ballSvg()}Профиль</div></div>
      <div class="profiles">${Object.values(S.profiles).map((x) => `
        <button class="profile ${x.id === S.active ? 'on' : ''}" data-id="${x.id}">
          <span class="avatar" style="${x.preset ? 'background:#ff7a59;color:#2a0f08' : ''}">${esc(initial(x.name))}</span>
          <b>${esc(x.name)}</b><small>${x.history.length} ${plural(x.history.length, 'тренировка', 'тренировки', 'тренировок')}</small></button>`).join('')}
        ${Object.keys(S.profiles).length < 4 ? '<button class="profile add" id="addP"><span class="avatar" style="background:var(--surface-3);color:var(--text)">+</span><b>Добавить</b><small>если с одного телефона</small></button>' : ''}
      </div>

      <h3 class="section-title">Данные профиля</h3>
      <div class="card">
        <div class="field"><label>Имя</label><input id="fName" value="${esc(p.name)}" maxlength="20"></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="field"><label>Рост, см</label><input id="fH" inputmode="numeric" value="${esc(p.height)}"></div>
          <div class="field"><label>Вес, кг</label><input id="fW" inputmode="decimal" value="${esc(p.bodyweight)}"></div>
        </div>
        <div class="field" style="margin:0"><label>Стартовые веса и фигурка</label>
          <div class="seg" id="preset" style="grid-template-columns:1fr 1fr;margin:0"><span class="thumb" style="width:calc((100% - 8px)/2)"></span>
          <button data-p="0">Мужская</button><button data-p="1">Женская</button></div>
          <p class="p-note" style="margin-top:6px">С женской фигуркой на главной доступна ещё одна программа, «Силуэт».</p></div>
      </div>

      <h3 class="section-title">Напоминания</h3>
      <div class="card">
        <div class="field"><label>Дни тренировок</label>
          <div class="days" id="rDays">${['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d, i) => `<button data-d="${(i + 1) % 7}" class="${S.settings.remind.days.includes((i + 1) % 7) ? 'on' : ''}">${d}</button>`).join('')}</div></div>
        <div class="field"><label>Время</label><input type="time" id="rTime" value="${esc(S.settings.remind.time)}"></div>
        <a class="btn small" id="gcal" target="_blank" rel="noopener">Добавить в Google Календарь</a>
        <div style="height:8px"></div>
        <button class="btn ghost small" id="ics">Файл для другого календаря (.ics)</button>
        <p class="p-note" style="margin-top:10px">Календарь напомнит в выбранные дни и время, даже если приложение закрыто.</p>
      </div>
      <div class="list" style="margin-top:8px">
        ${'<button class="row" id="nudge" style="text-align:left"><div class="l"><b>Если давно не тренировались</b><small>Уведомление через 3 дня без силовой. Android, установленное приложение</small></div><span class="switch ' + (S.settings.remind.nudge ? 'on' : '') + '"></span></button>'}
      </div>

      <h3 class="section-title">Темп повторов</h3>
      <div class="seg" id="tempo" style="margin-top:0"><span class="thumb"></span>
        <button data-t="0.75">Медленнее</button><button data-t="1">Обычный</button><button data-t="1.25">Быстрее</button></div>
      <p class="seg-hint">Фигурка и счёт повторов подстроятся под ваш темп.</p>

      <h3 class="section-title">Звук и подсказки</h3>
      <div class="list">
        ${toggleRow('beep', 'Звуковые сигналы', 'Счёт повторов и конец отдыха')}
        ${toggleRow('voice', 'Голосовые подсказки', 'Название упражнения, вес и отдых')}
        ${toggleRow('explain', 'Объяснять технику', 'Перед упражнением, а в паузе — частые ошибки')}
        <div class="voice-card">
          <div class="l"><b>Голос</b><small id="vHint"></small></div>
          <div class="seg" id="vKind" style="grid-template-columns:1fr 1fr"><span class="thumb" style="width:calc((100% - 8px)/2)"></span>
            <button data-k="1">Нейроголос</button><button data-k="0">Голос телефона</button></div>
          <div class="voice-pick"><select id="vSel"></select><button class="btn ghost small" id="vTest">Проверить</button></div>
          <div class="seg" id="vRate"><span class="thumb"></span>
            <button data-r="0.9">Медленнее</button><button data-r="1">Обычно</button><button data-r="1.1">Быстрее</button></div>
          <details class="voice-help"><summary>Как включить более живой голос</summary>
            <p><b>iPhone:</b> Настройки → Универсальный доступ → Устный контент → Голоса → Русский. Скачайте «Милена (улучшенный)» или «Юрий (улучшенный)», затем выберите его здесь.</p>
            <p><b>Android:</b> Настройки → Специальные возможности (или Система → Язык) → Синтез речи → Google. Установите русские голосовые данные и выберите голос высокого качества.</p>
            <p>После установки перезапустите приложение, новый голос появится в списке.</p>
          </details>
        </div>
        ${toggleRow('countVoice', 'Считать вслух', 'Голос называет каждый повтор')}
        ${toggleRow('vibrate', 'Вибрация', 'На Android')}
      </div>

      <h3 class="section-title">Контрольный тест</h3>
      ${(p.tests || []).length ? `<p class="seg-hint" style="margin:0 0 8px">Последний: ${new Date(p.tests[0].date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}${p.tests.length > 1 ? ', изменения к первому тесту' : ''}</p>
        <div class="list">${testRows(p.tests[0], p.tests.length > 1 ? p.tests[p.tests.length - 1] : null)}</div>` : '<p class="seg-hint" style="margin:0 0 8px">Ещё не проходили. Тест занимает около 10 минут.</p>'}
      <div style="height:8px"></div><button class="btn ghost" id="testP">Пройти тест</button>

      <h3 class="section-title">История</h3>
      <div class="list">${hist || '<div class="empty">Здесь появятся ваши тренировки</div>'}</div>

      <h3 class="section-title">Данные</h3>
      <div class="list">
        <button class="btn ghost small" id="exp">Сохранить копию данных</button>
        <label class="btn ghost small" style="cursor:pointer">Восстановить из файла<input type="file" id="imp" accept="application/json" hidden></label>
      </div>
      <p class="p-note" style="margin-top:14px;text-align:center">Данные хранятся только на этом телефоне.</p>
    </main>`);

    s.querySelectorAll('.profile[data-id]').forEach((b) => (b.onclick = () => { S.active = b.dataset.id; save(); render(); }));
    const add = s.querySelector('#addP');
    if (add) add.onclick = () => profileSheet('Новый профиль', 'Свой прогресс, веса и история. Удобно, если тренируетесь вдвоём с одного телефона.', (name, preset) => {
      let i = 1; while (S.profiles['p' + i]) i++;
      const id = 'p' + i;
      S.profiles[id] = freshProfile(id, name || 'Профиль ' + i, preset);
      S.active = id; save(); render();
    });
    const bind = (id, key) => (s.querySelector(id).onchange = (e) => { p[key] = e.target.value.trim() || (key === 'name' ? p.name : ''); save(); if (key === 'name') render(); });
    bind('#fName', 'name'); bind('#fH', 'height'); bind('#fW', 'bodyweight');
    const ps = s.querySelector('#preset');
    const setP = (v) => { ps.querySelector('.thumb').style.transform = `translateX(${v * 100}%)`; ps.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.p === v)); };
    setP(p.preset);
    ps.querySelectorAll('button').forEach((b) => (b.onclick = () => { p.preset = +b.dataset.p; save(); setP(p.preset); applyTheme(); }));
    s.querySelectorAll('[data-set]').forEach((b) => (b.onclick = () => {
      const k = b.dataset.set; S.settings[k] = !S.settings[k]; save();
      b.querySelector('.switch').classList.toggle('on', S.settings[k]);
      if (k === 'voice' && S.settings[k]) say('Голосовые подсказки включены', true);
    }));
    s.querySelector('#testP').onclick = testFlow;
    // выбор голоса
    const vSel = s.querySelector('#vSel');
    const fillVoices = () => {
      loadVoices();
      const cur = currentVoice();
      vSel.innerHTML = voices.length
        ? voices.slice().sort((a, b) => voiceScore(b) - voiceScore(a)).map((v) => `<option value="${esc(v.name)}"${cur && v.name === cur.name ? ' selected' : ''}>${esc(v.name)}</option>`).join('')
        : '<option>Голос телефона по умолчанию</option>';
      vSel.disabled = !voices.length;
    };
    fillVoices();
    window.PG.onVoices = () => { if (document.body.contains(vSel)) fillVoices(); };
    vSel.onchange = () => { S.settings.voiceName = vSel.value; save(); say('Привет! Так я буду подсказывать на тренировке.', true); };
    s.querySelector('#vTest').onclick = () => say(neuralOn() ? [VOICE.P.name(EX.goblet), VOICE.P.sets(3), VOICE.kgSpeech(EX.goblet, 10)] : 'Гоблет-присед. Три подхода. Держите гантель вертикально у груди, локти вниз.', true);
    // нейроголос или голос телефона
    const vk = s.querySelector('#vKind');
    const setK = () => {
      const on = !!S.settings.neural;
      vk.querySelector('.thumb').style.transform = `translateX(${on ? 0 : 100}%)`;
      vk.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.k === (on ? 1 : 0)));
      vSel.style.display = on ? 'none' : '';
      s.querySelector('.voice-help').style.display = on ? 'none' : '';
      s.querySelector('#vHint').textContent = on
        ? (VOICE.available() ? 'Живой голос Prince Nur, работает и без интернета' : 'Записи голоса ещё загружаются, пока говорит телефон')
        : 'Голоса берутся из настроек телефона';
    };
    setK();
    if (VOICE) VOICE.ready.then(() => { if (document.body.contains(vk)) setK(); });
    vk.querySelectorAll('button').forEach((b) => (b.onclick = () => { S.settings.neural = b.dataset.k === '1'; save(); setK(); say('Привет! Так я буду подсказывать на тренировке.', true); }));
    const vr = s.querySelector('#vRate');
    const setR = (r) => {
      const bs = [...vr.querySelectorAll('button')], idx = Math.max(0, bs.findIndex((b) => +b.dataset.r === r));
      bs.forEach((b, i) => b.classList.toggle('on', i === idx));
      vr.querySelector('.thumb').style.transform = `translateX(${idx * 100}%)`;
    };
    setR(S.settings.voiceRate || 1);
    vr.querySelectorAll('button').forEach((b) => (b.onclick = () => { S.settings.voiceRate = +b.dataset.r; save(); setR(S.settings.voiceRate); say('Так нормально?', true); }));
    // напоминания
    const R = S.settings.remind;
    const updCal = () => { s.querySelector('#gcal').href = gcalUrl(R); };
    updCal();
    s.querySelectorAll('#rDays button').forEach((b) => (b.onclick = () => {
      const d = +b.dataset.d, i = R.days.indexOf(d);
      if (i >= 0) { if (R.days.length > 1) R.days.splice(i, 1); } else R.days.push(d);
      R.days.sort(); save();
      s.querySelectorAll('#rDays button').forEach((x) => x.classList.toggle('on', R.days.includes(+x.dataset.d)));
      updCal();
    }));
    s.querySelector('#rTime').onchange = (e) => { R.time = e.target.value || '18:00'; save(); updCal(); };
    s.querySelector('#ics').onclick = () => download(icsText(R), 'pickle-gym-reminder.ics', 'text/calendar');
    s.querySelector('#nudge').onclick = async () => {
      const sw = s.querySelector('#nudge .switch');
      if (R.nudge) { R.nudge = false; save(); sw.classList.remove('on'); unregisterNudge(); return; }
      const res = await registerNudge();
      if (res === 'ok') { R.nudge = true; save(); sw.classList.add('on'); toast('Готово: напомню, если будет перерыв'); }
      else if (res === 'denied') toast('Уведомления запрещены в настройках браузера');
      else toast('Работает только в установленном приложении на Android. Используйте календарь');
    };
    // темп
    const tp = s.querySelector('#tempo');
    const setT = (v) => {
      const i = [0.75, 1, 1.25].indexOf(v);
      tp.querySelector('.thumb').style.transform = `translateX(${Math.max(0, i) * 100}%)`;
      tp.querySelectorAll('button').forEach((b) => b.classList.toggle('on', +b.dataset.t === v));
    };
    setT(S.settings.tempo || 1);
    tp.querySelectorAll('button').forEach((b) => (b.onclick = () => { S.settings.tempo = +b.dataset.t; save(); setT(S.settings.tempo); }));

    s.querySelector('#exp').onclick = () => download(JSON.stringify(S, null, 2), 'pickle-gym-' + new Date().toISOString().slice(0, 10) + '.json', 'application/json');
    s.querySelector('#imp').onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => {
        const d = JSON.parse(t);
        if (!d.profiles || !d.settings) throw new Error('bad');
        S = d; save(); toast('Данные восстановлены'); render();
      }).catch(() => toast('Не удалось прочитать файл'));
    };
    return s;
  }
  function download(text, name, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- календарь и уведомления ---------- */
  const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
  const appUrl = () => location.origin + location.pathname.replace(/index\.html$/, '');
  function firstSlot(R) {
    const [hh, mm] = R.time.split(':').map(Number);
    const d = new Date(); d.setSeconds(0, 0);
    for (let i = 0; i < 8; i++) {
      const c = new Date(d); c.setDate(d.getDate() + i); c.setHours(hh, mm, 0, 0);
      if (R.days.includes(c.getDay()) && c > d) return c;
    }
    return d;
  }
  const stamp = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') +
    'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
  function gcalUrl(R) {
    const st = firstSlot(R), en = new Date(st.getTime() + 60 * 60000);
    const q = new URLSearchParams({
      action: 'TEMPLATE', text: 'Тренировка Pickle Gym',
      dates: stamp(st) + '/' + stamp(en),
      ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      recur: 'RRULE:FREQ=WEEKLY;BYDAY=' + R.days.map((d) => BYDAY[d]).join(','),
      details: 'Открыть приложение: ' + appUrl(),
    });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  }
  function icsText(R) {
    const st = firstSlot(R), en = new Date(st.getTime() + 60 * 60000);
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pickle Gym//RU', 'BEGIN:VEVENT',
      'UID:pickle-gym-' + Date.now() + '@pickle-gym', 'DTSTAMP:' + stamp(new Date()),
      'DTSTART:' + stamp(st), 'DTEND:' + stamp(en),
      'RRULE:FREQ=WEEKLY;BYDAY=' + R.days.map((d) => BYDAY[d]).join(','),
      'SUMMARY:Тренировка Pickle Gym', 'DESCRIPTION:Открыть приложение: ' + appUrl(), 'URL:' + appUrl(),
      'BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Тренировка через 15 минут', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  async function registerNudge() {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return 'unsupported';
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return 'denied';
    const reg = await navigator.serviceWorker.ready;
    if (!('periodicSync' in reg)) return 'unsupported';
    try {
      await reg.periodicSync.register('pg-nudge', { minInterval: 12 * 60 * 60 * 1000 });
      reg.showNotification('Напоминания включены', { body: 'Напомню, если между силовыми будет перерыв больше 3 дней.', icon: 'icons/icon-192.png', tag: 'pg-test' });
      return 'ok';
    } catch (e) { return 'unsupported'; }
  }
  async function unregisterNudge() {
    try { const reg = await navigator.serviceWorker.ready; if ('periodicSync' in reg) await reg.periodicSync.unregister('pg-nudge'); } catch (e) { /* */ }
  }

  function toggleRow(k, title, sub) {
    return `<button class="row" data-set="${k}" style="text-align:left"><div class="l"><b>${title}</b><small>${sub}</small></div><span class="switch ${S.settings[k] ? 'on' : ''}"></span></button>`;
  }

  function toast(text, action, fn) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const t = h(`<div class="toast"><span>${esc(text)}</span>${action ? `<button>${esc(action)}</button>` : ''}</div>`);
    if (action) t.querySelector('button').onclick = fn;
    document.body.appendChild(t);
    if (!action) setTimeout(() => t.remove(), 2600);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && P) keepAwake(true);
  });

  /* ---------- PWA: офлайн и обновления ---------- */
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const ask = (w) => toast('Доступна новая версия', 'Обновить', () => {
        w.postMessage('skip');
        setTimeout(() => location.reload(), 1500); // запасной вариант, если смена воркера не пришла
      });
      setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000);
      if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); });
      });
    }).catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
  }

  /* Лист с именем и типом фигурки: первый запуск и новый профиль */
  function profileSheet(title, text, done) {
    const back = h('<div class="sheet-back"></div>');
    const sh = h(`<div class="sheet"><div class="grabber"></div>
      <h2>${esc(title)}</h2>
      <p class="sub" style="margin:6px 0 18px">${esc(text)}</p>
      <div class="field"><label>Имя</label><input id="n1" placeholder="Как вас зовут?" maxlength="20"></div>
      <div class="field"><label>Фигурка и стартовые веса</label>
        <div class="seg" id="pp" style="grid-template-columns:1fr 1fr;margin:0"><span class="thumb" style="width:calc((100% - 8px)/2)"></span>
        <button data-p="0" class="on">Мужская</button><button data-p="1">Женская</button></div></div>
      <div style="height:6px"></div><button class="btn" id="go">Поехали</button></div>`);
    document.body.append(back, sh);
    let preset = 0;
    sh.querySelectorAll('#pp button').forEach((b) => (b.onclick = () => {
      preset = +b.dataset.p;
      sh.querySelector('#pp .thumb').style.transform = `translateX(${preset * 100}%)`;
      sh.querySelectorAll('#pp button').forEach((x) => x.classList.toggle('on', x === b));
    }));
    const close = () => { sh.classList.add('closing'); back.classList.add('closing'); setTimeout(() => { sh.remove(); back.remove(); }, 280); };
    sh.querySelector('#go').onclick = () => { done(sh.querySelector('#n1').value.trim(), preset); close(); };
    return close;
  }
  function onboarding() {
    profileSheet('Добро пожаловать!', 'Прогресс хранится на этом телефоне. Если тренируетесь вдвоём с одного телефона, второй профиль можно добавить позже в разделе «Профиль».', (name, preset) => {
      S.profiles.p1.name = name || 'Профиль 1'; S.profiles.p1.preset = preset; save(); render();
    });
  }

  window.PG.app = { render, state: () => S, startWorkout };
  syncVoice();
  render();
  if (!S.profiles.p1.name) onboarding();
})();
