/* Pickle Gym — нейроголос.
 * Фразы заранее озвучены (ElevenLabs, голос Prince Nur) и лежат в audio/*.mp3,
 * audio/manifest.json сопоставляет текст фразы с файлом и длительностью.
 * Здесь же собираются тексты подсказок: тот же код использует scripts/voice/build.js,
 * поэтому всё, что приложение может сказать, заранее известно генератору.
 */
(function () {
  'use strict';
  const PG = (window.PG = window.PG || {});

  const norm = (t) => String(t).replace(/\s+/g, ' ').trim();
  const plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  };

  /* ---------- тексты фраз ---------- */
  const fmtKg = (kg) => String(kg).replace('.', ',');
  function kgSpeech(ex, kg) {
    const n = fmtKg(kg);
    if (ex.tool && ex.tool.cable) return `${n} килограмм на блоке.`;
    if (ex.pair) return `Гантели по ${n} килограмм в каждой руке.`;
    return `Гантель ${n} килограмм.`;
  }
  const P = {
    next: 'Далее.',
    name: (ex) => ex.name + '.',
    sets: (n) => `${n} ${plural(n, 'подход', 'подхода', 'подходов')}.`,
    kg: kgSpeech,
    how: (ex) => 'Как делать. ' + ex.cues.join(' '),
    mistakes: (ex) => 'Частые ошибки: ' + ex.mistakes.map((m) => m.toLowerCase()).join(', ') + '.',
    rest: (sec) => `Отдых ${sec} секунд.`,
    slow: 'Медленный темп.', // пауза между быстрыми интервалами
    switchSide: 'Смена стороны.',
    count: (n) => String(n),
    done: 'Тренировка завершена.',
    praises: ['Отличная работа!', 'Так держать!', 'Мощно!', 'Вы молодец!'],
  };

  /* Все фразы, которые может произнести приложение (для генератора).
     withShape === false — без фраз, которые нужны только программе «Силуэт». */
  function allPhrases(withShape) {
    const mine = (x) => withShape !== false || x.track !== 'shape';
    const { EX, PROGRAM, schemeFor, planScheme } = PG;
    const out = new Set();
    const add = (t) => out.add(norm(t));
    const rests = new Set([15, 20, 30, 45, 60, 75, 90, 105, 120]);
    let maxSets = 5, maxReps = 30;
    Object.values(EX).filter(mine).forEach((ex) => {
      add(P.name(ex)); add(P.how(ex)); add(P.mistakes(ex));
      ['easy', 'normal', 'hard'].forEach((l) => { const [s, , r] = schemeFor(ex, l); rests.add(r); maxSets = Math.max(maxSets, s); });
      if (ex.kg) kgValues(ex).forEach((kg) => add(kgSpeech(ex, kg)));
    });
    Object.keys(PROGRAM).filter((k) => mine(PROGRAM[k])).forEach((k) => PROGRAM[k].list.flat().forEach((id) => {
      ['easy', 'normal', 'hard'].forEach((l) => { const [s, r, rest] = planScheme(k, EX[id], l); rests.add(rest); maxSets = Math.max(maxSets, s); if (EX[id].type === 'reps') maxReps = Math.max(maxReps, r); });
    }));
    rests.delete(0);
    [...rests].forEach((r) => add(P.rest(r)));
    for (let n = 2; n <= maxSets; n++) add(P.sets(n));
    for (let n = 1; n <= maxReps; n++) add(P.count(n));
    if (withShape !== false) add(P.slow); // интервалы есть только в «Силуэте»
    [P.next, P.switchSide, P.done, ...P.praises, ...EXTRA].forEach(add);
    return [...out];
  }
  /* Веса, которые реально встречаются: стартовые и всё, куда можно дойти кнопками ± в плеере
     (та же арифметика, что в app.js: шаг 0,5 / 1 / 2,5 и округление до десятых). */
  const kgStep = (kg) => (kg < 5 ? 0.5 : kg < 20 ? 1 : 2.5);
  function kgValues(ex) {
    const max = ex.tool && ex.tool.cable ? 60 : ex.pair ? 30 : 40;
    const seen = new Set(), todo = ex.kg.filter((v) => v != null);
    while (todo.length) {
      const kg = todo.pop();
      if (seen.has(kg) || kg <= 0 || kg > max) continue;
      seen.add(kg);
      todo.push(+(kg + kgStep(kg)).toFixed(1), Math.max(0, +(kg - kgStep(kg - 0.01)).toFixed(1)));
    }
    return [...seen];
  }
  /* Отдельные короткие фразы приложения (настройки и т. п.). */
  const EXTRA = [
    'Голосовые подсказки включены',
    'Привет! Так я буду подсказывать на тренировке.',
    'Так нормально?',
    // заминка и контрольный тест (app.js: TESTS)
    'Заминка',
    'Планка: на сколько хватит',
    'Ровная линия от головы до пяток. Нажмите «Стоп», когда таз начнёт провисать или подниматься.',
    'Приседания за 60 секунд',
    'Полная амплитуда: бёдра до параллели, вверху выпрямиться. Считайте повторы сами, после сигнала введите число.',
    'Отжимания до отказа',
    'Без остановок, корпус ровный. Можно с колен, но в следующий раз так же. Введите, сколько получилось.',
    'Подъём на носок на одной ноге',
    'Полная амплитуда, темп: секунда вверх, секунда вниз. До отказа на каждой ноге, рукой держитесь за опору.',
    'Старт',
    'Стоп',
    'Время вышло',
    'Тест завершён. Результаты сохранены.',
  ];

  /* ---------- воспроизведение ---------- */
  let manifest = null, base = 'audio/';
  const ready = fetch(base + 'manifest.json').then((r) => (r.ok ? r.json() : null)).then((m) => { manifest = m && m.clips; return manifest; }).catch(() => null);

  const has = (t) => !!(manifest && manifest[norm(t)]);
  const duration = (parts) => (manifest ? parts.reduce((a, t) => a + ((manifest[norm(t)] || [0, 0])[1]), 0) : 0);
  const available = () => !!manifest;

  /* Один общий <audio>: iOS разрешает ему играть без касания, если он хоть раз запущен по касанию. */
  let token = 0, audio = null;
  const el = () => audio || (audio = new Audio());
  function unlock() {
    const a = el();
    if (a.dataset.unlocked) return;
    a.dataset.unlocked = '1';
    try { a.muted = true; const pr = a.play(); if (pr && pr.catch) pr.catch(() => {}); a.pause(); a.muted = false; } catch (e) { /* */ }
  }
  ['pointerdown', 'touchend', 'click'].forEach((ev) => window.addEventListener && window.addEventListener(ev, unlock, { once: true, capture: true }));
  function stop() {
    token++;
    if (audio) { try { audio.onended = audio.onerror = null; audio.pause(); } catch (e) { /* */ } }
  }
  /* Проигрывает части по очереди. Части без записи произносит fallback(text) (системный голос). */
  function play(parts, opts) {
    stop();
    const my = token, rate = (opts && opts.rate) || 1, fallback = opts && opts.fallback;
    const list = parts.map(norm).filter(Boolean);
    const step = (i) => {
      if (my !== token || i >= list.length) return;
      const hit = manifest && manifest[list[i]];
      if (!hit) { if (fallback) fallback(list[i], () => step(i + 1)); else step(i + 1); return; }
      const a = el();
      let moved = false;
      const next = () => { if (!moved) { moved = true; step(i + 1); } };
      const fail = () => { if (moved || my !== token) return; moved = true; if (fallback) fallback(list[i], () => step(i + 1)); else step(i + 1); };
      a.onended = next; a.onerror = fail;
      a.src = base + hit[0];
      a.defaultPlaybackRate = a.playbackRate = rate; a.preservesPitch = true;
      const pr = a.play();
      if (pr && pr.catch) pr.catch(fail);
    };
    step(0);
  }

  /* Тихая загрузка клипов в кэш, чтобы голос работал без интернета.
     Записи «Силуэта» скачиваются, только если на устройстве есть женский профиль,
     и удаляются, если такого профиля больше нет. */
  let shapeOn = false, started = false, run = 0;
  function precache() {
    if (!manifest || !('caches' in window)) return;
    const my = ++run, name = (r) => new URL(r.url).pathname.split('/').pop();
    const skip = new Set();
    if (!shapeOn) {
      const base0 = new Set(allPhrases(false));
      allPhrases().forEach((t) => { if (!base0.has(t) && manifest[t]) skip.add(manifest[t][0]); });
    }
    caches.open('pg-audio').then(async (c) => {
      const cached = await c.keys(), have = new Set(cached.map(name));
      for (const r of cached) if (skip.has(name(r))) await c.delete(r);
      for (const f of new Set(Object.values(manifest).map((v) => v[0]))) {
        if (my !== run) return; // профиль сменился, работает новый проход
        if (have.has(f) || skip.has(f)) continue;
        try { await c.add(base + f); } catch (e) { return; } // нет сети — докачаем в следующий раз
      }
    }).catch(() => {});
  }
  function useShape(on) {
    if (on === shapeOn) return;
    shapeOn = on;
    if (started) precache();
  }
  ready.then(() => setTimeout(() => { started = true; precache(); }, 4000));

  PG.voice = { P, norm, plural, kgSpeech, allPhrases, has, duration, available, play, stop, ready, useShape };
})();
