/* Pickle Gym — программа «Силуэт»: ягодицы, ноги, живот и кардио.
 * Отдельная от пиклбола программа, видна только в профиле с женской фигурой (см. app.js: trackOf).
 * Формат упражнений тот же, что в exercises.js. Дополнительно:
 *   cycle(ph) — поза как функция фазы 0..1 для непрерывных движений (кардио, «велосипед»);
 *   machine — кардиотренажёр (js/figure.js: MACHINES);
 *   pose.spine — сгиб позвоночника, pose.dx/dy — сдвиг точки опоры.
 */
(function () {
  'use strict';
  const { EX, PROGRAM } = window.PG;
  const NEW = {};
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const smooth = (v) => 0.5 - cos(Math.PI * clamp(v)) / 2;
  const far = (p) => [p[0] - 5, p[1] - 3]; // дальняя сторона тела смещена вглубь
  /* Повтор из двух поз: исходная и рабочая. t = [пауза, туда, пауза, обратно]. */
  const rep = (a, b, t) => [{ d: t[0], hold: true, p: a }, { d: t[1], p: a }, { d: t[2], hold: true, p: b }, { d: t[3], p: b }];

  /* ===================== Кардио ===================== */

  /* Шаг по полотну: опорная стопа едет назад вместе с лентой, другая переносится вперёд. */
  const DECK = { x: 200, y: 274, k: 0.1 };
  function step(u) {
    let x, lift = 0, ft = 96;
    if (u < 0.6) {
      x = 30 - 100 * u;
      const q = clamp((u - 0.4) / 0.2), e = clamp(1 - u / 0.08);
      lift = 9 * q * q; ft += 12 * e - 45 * q;
    } else {
      const v = (u - 0.6) / 0.4;
      x = -30 + 60 * smooth(v);
      lift = 9 * (1 - v) * (1 - v) + 11 * sin(Math.PI * v); ft += -45 + 57 * smooth(v * 1.1);
    }
    return { at: [196 + x, DECK.y + (DECK.x - 196 - x) * DECK.k - 4 - lift], ft };
  }
  NEW.treadmill = {
    name: 'Ходьба в горку',
    short: 'Кардио, ягодицы, икры',
    equip: 'Беговая дорожка',
    type: 'time', scheme: [1, 900, 0], kg: null,
    anchor: { joint: 'hip', at: [196, 190] }, shadowX: 200,
    machine: 'treadmill', deck: DECK, bounds: [104, 120, 318, 290],
    cues: [
      'Поставьте наклон дорожки 5–8% и скорость 4,5–5,5 километра в час.',
      'Идите широким шагом, толкайтесь пяткой и всей стопой.',
      'За поручни не держитесь, руки работают как при ходьбе.',
      'Темп такой, чтобы вы могли говорить фразами, но не петь.',
    ],
    mistakes: ['Повисать на поручнях', 'Наклон корпуса от поясницы', 'Слишком высокая скорость с первых минут'],
    frames: [{ d: 1.15, p: {} }],
    cycle(ph) {
      const n = step(ph), f = step((ph + 0.5) % 1), a = cos(TAU * (ph - 0.03));
      return { torso: 172, head: 176, dy: 1.6 * cos(2 * TAU * ph), ikN: 1, ikF: 1, atN: n.at, atF: far(f.at), ftN: n.ft, ftF: f.ft,
        uaN: 6 - 26 * a, faN: 34 - 34 * a, uaF: 6 + 26 * a, faF: 34 + 34 * a, belt: ph * 100 };
    },
    ik: { N: { at: [0, 0] }, F: { at: [0, 0] } },
  };

  NEW.elliptical = {
    name: 'Эллипсоид',
    short: 'Кардио без удара по коленям',
    equip: 'Эллиптический тренажёр',
    type: 'time', scheme: [1, 900, 0], kg: null,
    anchor: { joint: 'hip', at: [198, 191] }, shadowX: 210,
    machine: 'elliptical', pivot: [250, 202], bounds: [124, 116, 312, 290],
    cues: [
      'Встаньте на педали всей стопой, корпус прямой.',
      'Толкайте педали пятками, рукояти тяните и толкайте руками.',
      'Поставьте среднее сопротивление, чтобы ноги не проваливались вниз.',
      'Держите ровный темп: дыхание частое, но говорить фразами можно.',
    ],
    mistakes: ['Опора на носки', 'Сутулая спина', 'Слишком лёгкое сопротивление'],
    frames: [{ d: 1.25, p: {} }],
    cycle(ph) {
      const V = [250, 202];
      const foot = (t) => [200 + 26 * sin(t), 268 - 9 * cos(t)];
      const hand = (t) => { const a = ((18 + 14 * sin(t)) * Math.PI) / 180; return [V[0] - 47 * sin(a), V[1] - 47 * cos(a)]; };
      const t = TAU * ph, n = foot(t), f = far(foot(t + Math.PI));
      return { torso: 175, head: 178, dy: 1.2 * cos(2 * t), ikN: 1, ikF: 1, atN: [n[0] - 4, n[1] - 5], atF: [f[0] - 4, f[1] - 5],
        ftN: 88 + 9 * sin(t + 0.6), ftF: 88 - 9 * sin(t + 0.6), pedN: n, pedF: f,
        ikaN: 1, ikaF: 1, haN: hand(t), haF: far(hand(t + Math.PI)), hdN: 120, hdF: 120, crank: ph * 360 };
    },
    ik: { N: { at: [0, 0] }, F: { at: [0, 0] } }, ikArm: { N: { at: [0, 0], pref: [-0.4, 1] }, F: { at: [0, 0], pref: [-0.4, 1] } },
  };

  const CRANK = [200, 246];
  function ride(ph, lean) {
    const t = TAU * ph, pedal = (a) => [CRANK[0] + 14 * sin(a), CRANK[1] - 14 * cos(a)];
    const n = pedal(t), f = far(pedal(t + Math.PI));
    return { torso: lean, head: lean + 14, ikN: 1, ikF: 1, atN: [n[0] - 9, n[1] - 6], atF: [f[0] - 9, f[1] - 6],
      ftN: 84 + 9 * cos(t), ftF: 84 - 9 * cos(t), pedN: n, pedF: f, ikaN: 1, ikaF: 1, hdN: 100, hdF: 100, crank: ph * 360 };
  }
  const BIKE = {
    equip: 'Велотренажёр', kg: null,
    anchor: { joint: 'hip', at: [170, 176] }, shadowX: 205,
    machine: 'bike', crank: CRANK, bounds: [130, 100, 294, 290],
    ik: { N: { at: [0, 0] }, F: { at: [0, 0] } },
    ikArm: { N: { at: [238, 156], pref: [-0.2, 1] }, F: { at: [234, 154], pref: [-0.2, 1] } },
  };
  NEW.bike = Object.assign({}, BIKE, {
    name: 'Велотренажёр',
    short: 'Кардио, ноги без ударной нагрузки',
    type: 'time', scheme: [1, 900, 0],
    cues: [
      'Седло на высоте тазовой кости: внизу колено почти прямое.',
      'Поставьте лёгкое сопротивление и крутите часто, 80–90 оборотов в минуту.',
      'Спина прямая, плечи расслаблены, руки не держат вес тела.',
      'Дыхание частое, но говорить фразами можно.',
    ],
    mistakes: ['Слишком низкое седло', 'Тяжёлое сопротивление и медленные обороты', 'Раскачивание таза'],
    frames: [{ d: 0.95, p: {} }],
    cycle: (ph) => ride(ph, 151),
  });
  NEW.bikehiit = Object.assign({}, BIKE, {
    name: 'Интервалы на велотренажёре',
    short: 'Кардио: 30 секунд быстро, минута медленно',
    type: 'time', scheme: [8, 30, 60], easyRest: true,
    levels: { easy: [6, 30, 75], hard: [10, 30, 60] },
    cues: [
      'Чередуйте 30 секунд быстро и минуту медленно.',
      'В быстром отрезке крутите так, чтобы говорить было трудно.',
      'В медленном снизьте темп, но не останавливайтесь.',
      'Таз остаётся на седле, корпус не раскачивается.',
    ],
    mistakes: ['Старт на полную силу с первого интервала', 'Остановка вместо медленного темпа', 'Подпрыгивание на седле'],
    frames: [{ d: 0.62, p: {} }],
    cycle: (ph) => ride(ph, 144),
  });

  /* ===================== Ягодицы и ноги ===================== */

  NEW.hipthrust = {
    name: 'Ягодичный мост со скамьи',
    short: 'Ягодицы, главное упражнение',
    equip: 'Скамья, гантель на тазу',
    type: 'reps', scheme: [3, 12, 75], kg: [20, 10],
    anchor: { joint: 'shoulder', at: [150, 236] }, shadowX: 200,
    props: [{ type: 'bench', x: 106, y: 247, w: 52 }],
    ik: { N: { at: [243, 286], pref: [0.3, -1] }, F: { at: [238, 284], pref: [0.3, -1] } },
    tool: { lap: true },
    cues: [
      'Сядьте спиной к скамье, лопатки на её краю, гантель на тазу.',
      'Стопы на ширине таза, вверху голени стоят вертикально.',
      'Толкайтесь пятками и поднимите таз до прямой линии от плеч до колен.',
      'Вверху сожмите ягодицы на секунду, подбородок опущен к груди.',
      'Медленно опустите таз, не садясь на пол.',
    ],
    mistakes: ['Прогиб в пояснице вверху', 'Толчок носками', 'Стопы слишком далеко или близко'],
    frames: rep(
      { torso: -131, head: -148, uaN: 60, suaN: 0.85, faN: 82, sfaN: 0.72, hdN: 70, uaF: 58, suaF: 0.85, faF: 80, sfaF: 0.72, hdF: 68, ikN: 1, ikF: 1 },
      { torso: -95, head: -122, uaN: 84, suaN: 0.85, faN: 122, sfaN: 0.72, hdN: 98, uaF: 82, suaF: 0.85, faF: 120, sfaF: 0.72, hdF: 96, ikN: 1, ikF: 1 }, [0.3, 1.0, 1.0, 1.5]),
  };

  NEW.kickback = {
    name: 'Отведение ноги назад на блоке',
    short: 'Ягодицы, форма и подтянутость',
    equip: 'Нижний блок, манжета на щиколотку',
    type: 'reps', scheme: [3, 15, 30], kg: [7.5, 5], perSide: true,
    anchor: { joint: 'ankleF', at: [195, 283] }, shadowX: 205,
    props: [{ type: 'post', x: 268, y: 84, px: 273, py: 276 }],
    ikArm: { N: { at: [266, 158], pref: [0, 1] }, F: { at: [265, 151], pref: [0, 1] } },
    tool: { cable: { from: [273, 276], to: 'ankleN' } },
    cues: [
      'Закрепите манжету на щиколотке, встаньте лицом к блоку и возьмитесь за стойку.',
      'Корпус чуть наклонён вперёд, опорное колено мягкое, живот подтянут.',
      'Отведите ногу назад и немного вверх за счёт ягодицы.',
      'Задержитесь на секунду, поясница не прогибается.',
      'Медленно верните ногу, не бросая вес.',
    ],
    mistakes: ['Прогиб в пояснице', 'Мах с раскачкой', 'Разворот таза в сторону'],
    frames: rep(kick({ thN: 16, shN: 4, ftN: 94 }), kick({ thN: -34, shN: -42, ftN: 42 }), [0.3, 0.9, 0.7, 1.4]),
  };
  function kick(o) { return Object.assign({ torso: 157, head: 166, thF: 7, shF: -5, ftF: 90, ikaN: 1, ikaF: 1, hdN: 95, hdF: 95 }, o); }

  NEW.cableabd = {
    name: 'Отведение ноги в сторону на блоке',
    short: 'Боковая часть ягодиц, линия бедра',
    equip: 'Нижний блок, манжета на щиколотку',
    type: 'reps', scheme: [3, 15, 30], kg: [5, 2.5], perSide: true, front: true,
    anchor: { joint: 'ankleF', at: [188, 286] }, shadowX: 195,
    props: [{ type: 'post', x: 124, y: 92, px: 133, py: 278 }],
    ikArm: { F: { at: [138, 172], pref: [-0.3, 1] } },
    tool: { cable: { from: [133, 278], to: 'ankleN' } },
    cues: [
      'Встаньте боком к блоку, манжета на дальней от него ноге, рукой держитесь за стойку.',
      'Корпус ровный, опорное колено мягкое.',
      'Отведите прямую ногу в сторону, носок смотрит вперёд.',
      'Остановитесь, когда таз начинает наклоняться, и задержитесь на секунду.',
      'Медленно верните ногу.',
    ],
    mistakes: ['Наклон корпуса в другую сторону', 'Носок развёрнут наружу', 'Мах с инерцией'],
    frames: rep(abd({ thN: 2, shN: -2, ftN: 66 }), abd({ torso: 182, head: 181, thN: 36, shN: 35, ftN: 98 }), [0.3, 1.0, 0.7, 1.5]),
  };
  function abd(o) { return Object.assign({ thF: 1, shF: -1, ftF: -70, sftN: 0.6, sftF: 0.6, uaN: 42, faN: -52, sfaN: 0.92, hdN: -80, shdN: 0.7, ikaF: 1, hdF: -120, shdF: 0.6 }, o); }

  NEW.slrdl = {
    name: 'Румынская тяга на одной ноге',
    short: 'Ягодицы, задняя поверхность бедра, баланс',
    equip: 'Две лёгкие гантели',
    type: 'reps', scheme: [3, 10, 45], kg: [6, 4], pair: true, perSide: true,
    anchor: { joint: 'ankleN', at: [205, 286] }, shadowX: 200,
    tool: { dbN: true, dbF: true },
    cues: [
      'Встаньте на одну ногу, колено чуть согнуто, гантели в опущенных руках.',
      'Отводите таз назад и наклоняйтесь, свободная нога уходит назад.',
      'Спина прямая, таз смотрит в пол, гантели скользят вдоль ноги.',
      'Почувствуйте натяжение сзади бедра и вернитесь, толкая таз вперёд.',
      'Если теряете баланс, придерживайтесь одной рукой за стойку.',
    ],
    mistakes: ['Круглая спина', 'Разворот таза в сторону', 'Приседание вместо наклона'],
    frames: rep({ thN: 6, shN: -6, thF: -6, shF: -26, ftF: 50, uaN: 0, faN: 0, uaF: 0, faF: 0 },
      { torso: 106, head: 118, thN: 26, shN: -9, thF: -68, shF: -74, ftF: 14, uaN: -2, faN: -2, uaF: -2, faF: -2 }, [0.4, 1.7, 0.4, 1.4]),
  };

  NEW.pullthrough = {
    name: 'Протяжка блока между ног',
    short: 'Ягодицы, задняя поверхность бедра',
    equip: 'Нижний блок, канат',
    type: 'reps', scheme: [3, 15, 60], kg: [20, 10],
    anchor: { joint: 'ankleN', at: [215, 286] }, shadowX: 205,
    props: [{ type: 'post', x: 92, y: 84, px: 104, py: 266 }],
    tool: { cable: { from: [104, 266], hand: 'mid' } },
    cues: [
      'Встаньте спиной к нижнему блоку, канат проходит между ног, отойдите на шаг.',
      'Ноги чуть шире таза, колени слегка согнуты.',
      'Отведите таз назад и наклонитесь с прямой спиной, руки уходят между ног.',
      'Толкните таз вперёд и выпрямитесь, сжимая ягодицы.',
      'Руки только держат канат, тянут ягодицы.',
    ],
    mistakes: ['Тяга руками', 'Круглая спина', 'Отклонение назад в верхней точке'],
    frames: rep({ torso: 112, head: 126, thN: 32, shN: -12, thF: 31, shF: -12, uaN: -22, faN: -34, hdN: -40, uaF: -24, faF: -36, hdF: -42 },
      { torso: 180, head: 180, thN: 0, shN: 0, thF: 0, shF: 0, uaN: 10, faN: 14, hdN: 0, uaF: 8, faF: 12, hdF: 0 }, [0.3, 1.0, 0.8, 1.6]),
  };

  NEW.revlunge = {
    name: 'Обратные выпады',
    short: 'Ягодицы, бёдра, баланс',
    equip: 'Две лёгкие гантели',
    type: 'reps', scheme: [3, 10, 60], kg: [6, 3], pair: true, perSide: true,
    anchor: { joint: 'ankleN', at: [220, 286] }, shadowX: 195,
    tool: { dbN: true, dbF: true },
    cues: [
      'Встаньте прямо, ноги на ширине таза, гантели в опущенных руках.',
      'Сделайте широкий шаг назад и опуститесь, заднее колено почти касается пола.',
      'Корпус чуть наклонён вперёд, вес на пятке передней ноги.',
      'Вернитесь, толкаясь передней ногой.',
    ],
    mistakes: ['Толчок задней ногой', 'Переднее колено уходит внутрь', 'Слишком короткий шаг'],
    frames: rep({ thN: 2, shN: -2, thF: 0, shF: 0, ftF: 90, uaN: 0, faN: 0, uaF: 0, faF: 0 },
      { torso: 166, head: 172, thN: 84, shN: -7, thF: -22, shF: -96, ftF: 12, uaN: 0, faN: 0, uaF: 0, faF: 0 }, [0.3, 1.5, 0.3, 1.2]),
  };

  NEW.sumo = {
    name: 'Присед плие с гантелью',
    short: 'Ягодицы, внутренняя часть бедра',
    equip: 'Гантель',
    type: 'reps', scheme: [3, 15, 60], kg: [14, 8], front: true,
    anchor: { joint: 'hip', at: [200, 212] }, shadowX: 200,
    ik: { N: { at: [246, 286], bend: 0, out: 2.1 }, F: { at: [154, 286], bend: 0, out: -2.1 } },
    grip: { off: [-2, 0], pref: [-1, 0.6] }, tool: { goblet: true },
    cues: [
      'Поставьте ноги шире плеч, носки разверните наружу.',
      'Держите гантель двумя руками внизу, руки прямые.',
      'Опускайтесь вертикально вниз, колени идут в сторону носков.',
      'Опуститесь до параллели бёдер с полом, спина прямая.',
      'Встаньте, толкаясь пятками и сжимая ягодицы.',
    ],
    mistakes: ['Колени заваливаются внутрь', 'Наклон корпуса вперёд', 'Пятки отрываются'],
    frames: rep(plie(0), plie(1), [0.3, 1.5, 0.4, 1.2]),
  };
  function plie(k) {
    return { dy: k * 34, ikN: 1, ikF: 1, ftN: 80, ftF: -80, sftN: 0.85, sftF: 0.85, uaN: -7, faN: -17, hdN: 0, shdN: 0.8, shdF: 0.8, uaF: 7, faF: 17, hdF: 0 };
  }

  NEW.sglbridge = {
    name: 'Мостик на одной ноге',
    short: 'Ягодицы, кор',
    equip: 'Коврик',
    type: 'reps', scheme: [3, 12, 30], kg: null, perSide: true,
    anchor: { joint: 'ankleN', at: [272, 284] }, shadowX: 220,
    props: [{ type: 'mat', x: 132, w: 176 }],
    cues: [
      'Лягте на спину, одна стопа на полу у таза, вторая нога прямая.',
      'Напрягите живот и надавите пяткой в пол.',
      'Поднимите таз до прямой линии от плеч до колена, бёдра на одном уровне.',
      'Сожмите ягодицу на секунду и медленно опуститесь.',
    ],
    mistakes: ['Таз перекашивается', 'Прогиб в пояснице', 'Толчок носком'],
    frames: rep(sbr({ torso: -90, head: -90, thN: 145, shN: 10, thF: 126, shF: 122, ftF: 190 }),
      sbr({ torso: -63, head: -76, thN: 108, shN: 0, thF: 110, shF: 108, ftF: 180 }), [0.3, 1.0, 0.9, 1.4]),
  };
  function sbr(o) { return Object.assign({ uaN: 90, faN: 90, hdN: 90, uaF: 90, faF: 90, hdF: 90, ftN: 90 }, o); }

  NEW.donkey = {
    name: 'Мах согнутой ногой на четвереньках',
    short: 'Ягодицы, без нагрузки на колени',
    equip: 'Коврик',
    type: 'reps', scheme: [3, 15, 30], kg: null, perSide: true,
    anchor: { joint: 'kneeF', at: [168, 278] }, shadowX: 200,
    props: [{ type: 'mat', x: 100, w: 160 }],
    ikArm: { N: { at: [226, 284], pref: [-1, 0] }, F: { at: [221, 281], pref: [-1, 0] } },
    cues: [
      'Встаньте на четвереньки, ладони под плечами, колени под тазом.',
      'Подтяните живот, спина ровная, взгляд в пол.',
      'Поднимите согнутую ногу стопой к потолку, пока бедро не станет параллельно полу.',
      'Сожмите ягодицу на секунду.',
      'Медленно опустите колено, не ставя его на пол.',
    ],
    mistakes: ['Прогиб в пояснице', 'Таз разворачивается в сторону', 'Резкий мах'],
    frames: rep(quad({ thN: 2, shN: -90, ftN: -88 }), quad({ thN: -86, shN: -172, ftN: -92 }), [0.3, 0.9, 0.8, 1.3]),
  };
  function quad(o) { return Object.assign({ torso: 100, head: 106, thF: 0, shF: -90, ftF: -86, ikaN: 1, ikaF: 1, hdN: 90, hdF: 90 }, o); }

  NEW.sidehip = {
    name: 'Подъём ноги лёжа на боку',
    short: 'Боковая часть ягодиц',
    equip: 'Коврик',
    type: 'reps', scheme: [3, 15, 30], kg: null, perSide: true, front: true,
    anchor: { joint: 'hip', at: [205, 272] }, shadowX: 205,
    props: [{ type: 'mat', x: 96, w: 206 }],
    cues: [
      'Лягте на бок, голова на вытянутой руке, вторая рука в упоре перед собой.',
      'Тело в одну линию, верхняя нога чуть позади корпуса.',
      'Поднимите прямую верхнюю ногу, носок смотрит вперёд и чуть вниз.',
      'Задержитесь на секунду и медленно опустите, не кладя ногу на другую.',
    ],
    mistakes: ['Корпус заваливается назад', 'Носок развёрнут в потолок', 'Мах с инерцией'],
    frames: rep(side({ thN: 92, shN: 92 }), side({ thN: 127, shN: 127, ftN: 30 }), [0.3, 1.0, 0.8, 1.4]),
  };
  function side(o) {
    return Object.assign({ torso: -92, head: -108, thF: 90, shF: 90, ftN: 0, ftF: 0, sftN: 0.6, sftF: 0.6,
      uaF: -93, faF: -90, hdF: -90, uaN: 74, suaN: 0.78, faN: 34, sfaN: 0.62, hdN: 80, shdN: 0.7 }, o);
  }

  /* ===================== Живот и талия ===================== */

  NEW.deadbug = {
    name: '«Мёртвый жук»',
    short: 'Глубокий пресс, плоский живот',
    equip: 'Коврик',
    type: 'reps', scheme: [3, 8, 30], kg: null,
    anchor: { joint: 'hip', at: [200, 276] }, shadowX: 200,
    props: [{ type: 'mat', x: 92, w: 206 }],
    cues: [
      'Лягте на спину, руки к потолку, колени над тазом под прямым углом.',
      'Прижмите поясницу к полу и подтяните живот.',
      'На выдохе опустите противоположные руку и ногу почти до пола.',
      'Вернитесь и повторите другой стороной. Две стороны — один повтор.',
      'Если поясница отрывается, опускайте ногу не так низко.',
    ],
    mistakes: ['Поясница отрывается от пола', 'Задержка дыхания', 'Слишком быстрый темп'],
    frames: [
      { d: 1.0, p: bug(0, 0) }, { d: 0.4, hold: true, p: bug(0, 1) }, { d: 1.0, p: bug(0, 1) },
      { d: 1.0, p: bug(0, 0) }, { d: 0.4, hold: true, p: bug(1, 0) }, { d: 1.0, p: bug(1, 0) },
    ],
  };
  /* n, f — насколько опущены ближняя и дальняя нога; руки опускаются накрест. */
  function bug(n, f) {
    return { torso: -90, head: -92, thN: 178 - 76 * n, shN: 90 + 6 * n, ftN: 170, thF: 178 - 76 * f, shF: 90 + 6 * f, ftF: 170,
      uaN: -180 + 82 * f, faN: -180 + 82 * f, hdN: -180 + 82 * f, uaF: -180 + 82 * n, faF: -180 + 82 * n, hdF: -180 + 82 * n };
  }

  NEW.legraise = {
    name: 'Подъём ног лёжа',
    short: 'Нижняя часть живота',
    equip: 'Коврик',
    type: 'reps', scheme: [3, 12, 45], kg: null,
    anchor: { joint: 'shoulder', at: [150, 276] }, shadowX: 205,
    props: [{ type: 'mat', x: 92, w: 206 }],
    cues: [
      'Лягте на спину, ладони под тазом, ноги почти прямые.',
      'Прижмите поясницу к полу.',
      'Поднимите ноги вверх и в конце слегка подкрутите таз.',
      'Опускайте 2–3 секунды и остановитесь, пока поясница ещё прижата.',
      'Если тяжело, согните колени.',
    ],
    mistakes: ['Поясница отрывается от пола', 'Рывок ногами', 'Ноги падают вниз'],
    frames: rep(raise({ torso: -90, thN: 100, shN: 97, ftN: 150, thF: 99, shF: 96, ftF: 150 }),
      raise({ torso: -84, thN: 180, shN: 174, ftN: 225, thF: 179, shF: 173, ftF: 225 }), [0.3, 1.2, 0.4, 2.2]),
  };
  function raise(o) { return Object.assign({ head: -92, uaN: 88, faN: 90, hdN: 90, uaF: 88, faF: 90, hdF: 90 }, o); }

  NEW.bicycle = {
    name: 'Скручивания «велосипед»',
    short: 'Пресс и косые, талия',
    equip: 'Коврик',
    type: 'time', scheme: [3, 30, 30], kg: null,
    levels: { easy: [2, 25, 40], hard: [4, 35, 30] },
    anchor: { joint: 'hip', at: [200, 276] }, shadowX: 200,
    props: [{ type: 'mat', x: 96, w: 206 }],
    cues: [
      'Лягте на спину, кончики пальцев у висков, лопатки оторваны от пола.',
      'Подтяните колено к груди и поверните к нему противоположное плечо.',
      'Вторая нога в это время вытянута над полом.',
      'Меняйте стороны плавно, поворачивая корпус, а не локти.',
    ],
    mistakes: ['Тянуть голову руками', 'Слишком быстрый темп', 'Поясница отрывается от пола'],
    frames: [{ d: 2.0, p: {} }],
    cycle(ph) {
      const s = sin(TAU * ph), k = 0.5 + s / 2, m = 1 - k; // k — ближнее колено у груди, m — дальнее
      return { torso: -97, spine: -26, head: -138, thN: 104 + 92 * k, shN: 99 - 15 * k, ftN: 130, thF: 104 + 92 * m, shF: 99 - 15 * m, ftF: 130,
        // корпус поворачивается к колену: противоположный локоть идёт вперёд, кисти у висков
        ...elbow('N', m), ...elbow('F', k) };
    },
  };

  /* Кисть у виска, локоть на пути от «в сторону» (0) к «навстречу колену» (1). */
  function elbow(s, k) {
    const dx = s === 'F' ? -5 : 0, S = [154 + dx, 259], W = [146 + dx, 240], E = [146 + 30 * k + dx, 228 + 7 * k];
    const deg = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI, len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
    const f = deg(E, W);
    return { ['ua' + s]: deg(S, E), ['sua' + s]: len(S, E) / 30, ['fa' + s]: f, ['sfa' + s]: Math.max(0.35, len(E, W) / 27), ['hd' + s]: -120, ['shd' + s]: 0.7 };
  }

  NEW.climber = {
    name: '«Альпинист»',
    short: 'Живот и кардио',
    equip: 'Коврик',
    type: 'time', scheme: [3, 30, 30], kg: null,
    levels: { easy: [2, 20, 45], hard: [4, 40, 30] },
    anchor: { joint: 'shoulder', at: [246, 228] }, shadowX: 185,
    props: [{ type: 'mat', x: 98, w: 180 }],
    ikArm: { N: { at: [251, 284], pref: [-1, 0] }, F: { at: [246, 281], pref: [-1, 0] } },
    ik: { N: { at: [0, 0] }, F: { at: [0, 0] } },
    cues: [
      'Встаньте в упор на прямые руки, ладони под плечами.',
      'Тело ровное, живот подтянут.',
      'По очереди подтягивайте колени к груди.',
      'Таз не поднимается вверх, плечи остаются над ладонями.',
      'Начните спокойно и ускоряйтесь, только пока держите форму.',
    ],
    mistakes: ['Таз поднимается вверх', 'Плечи уходят назад', 'Стопы громко бьют по полу'],
    frames: [{ d: 1.1, p: {} }],
    cycle(ph) {
      const leg = (t) => { const k = 0.5 - cos(t) / 2; return { at: [122 + 74 * k, 276 - 22 * sin(Math.PI * k) - 10 * k], ft: 12 + 20 * k }; };
      const t = TAU * ph, n = leg(t), f = leg(t + Math.PI);
      return { torso: 101, head: 108, dy: 1.5 * cos(2 * t), ikN: 1, ikF: 1, atN: n.at, atF: far(f.at), ftN: n.ft, ftF: f.ft, ikaN: 1, ikaF: 1, hdN: 90, hdF: 90 };
    },
  };

  NEW.cablecrunch = {
    name: 'Скручивания на блоке стоя на коленях',
    short: 'Пресс с весом',
    equip: 'Верхний блок, канат',
    type: 'reps', scheme: [3, 15, 45], kg: [20, 10],
    anchor: { joint: 'kneeN', at: [176, 281] }, shadowX: 190,
    props: [{ type: 'mat', x: 112, w: 130 }, { type: 'post', x: 282, y: 78, px: 262, py: 88 }],
    tool: { cable: { from: [262, 88], hand: 'mid' } },
    cues: [
      'Встаньте на колени лицом к верхнему блоку, канат у висков.',
      'Таз неподвижен, бёдра почти вертикально.',
      'На выдохе скрутите корпус, приближая рёбра к тазу.',
      'Спина округляется: это работа пресса, а не наклон.',
      'Медленно вернитесь, сохраняя натяжение.',
    ],
    mistakes: ['Тяга руками', 'Таз садится на пятки', 'Наклон с прямой спиной'],
    frames: rep(crunch({ torso: 172, spine: -4, head: 164, uaN: 40, faN: 168, hdN: 172, uaF: 38, faF: 166, hdF: 170 }),
      crunch({ torso: 152, spine: -66, head: 62, uaN: -6, faN: 150, hdN: 140, uaF: -8, faF: 148, hdF: 138 }), [0.3, 1.2, 0.6, 1.6]),
  };
  function crunch(o) { return Object.assign({ thN: 4, shN: -90, ftN: -90, thF: 4, shF: -90, ftF: -90 }, o); }

  /* ===================== Заминка ===================== */
  const hold2 = (a, b) => [{ d: 2.4, p: a }, { d: 2.4, p: b }];

  NEW.figure4 = {
    name: 'Растяжка ягодиц лёжа',
    short: 'Ягодицы, таз',
    equip: 'Коврик',
    type: 'time', scheme: [1, 30, 0], kg: null, perSide: true,
    anchor: { joint: 'hip', at: [200, 276] }, shadowX: 195,
    props: [{ type: 'mat', x: 96, w: 180 }],
    cues: [
      'Лягте на спину, положите щиколотку одной ноги на колено другой.',
      'Обхватите руками бедро нижней ноги.',
      'Мягко притяните его к груди, пока не почувствуете натяжение в ягодице.',
      'Плечи и голова лежат на коврике. Дышите спокойно.',
    ],
    mistakes: ['Голова и плечи отрываются от пола', 'Рывки вместо плавного натяжения', 'Боль в колене'],
    ik: { N: { at: [0, 0], pref: [1, 0.15] } },
    ikArm: { N: { at: [0, 0], pref: [0.2, 1] }, F: { at: [0, 0], pref: [0.2, 1] } },
    frames: [{ d: 4.8, p: {} }],
    cycle(ph) {
      const k = 0.5 - cos(TAU * ph) / 2, a = ((172 + 14 * k) * Math.PI) / 180;
      const knee = [195 + sin(a) * 44, 273 + cos(a) * 44], mid = [195 + sin(a) * 26 + 5, 273 + cos(a) * 26];
      return { torso: -90, head: -91, thF: 172 + 14 * k, shF: 92 + 8 * k, ftF: 170, ikN: 1, atN: [knee[0] - 3, knee[1] - 7], ftN: 200, sftN: 0.8,
        ikaN: 1, ikaF: 1, haN: mid, haF: [mid[0] - 3, mid[1] + 1], hdN: 110, hdF: 110 };
    },
  };

  NEW.sphinx = {
    name: 'Поза сфинкса',
    short: 'Растяжка живота, спина',
    equip: 'Коврик',
    type: 'time', scheme: [1, 30, 0], kg: null,
    anchor: { joint: 'hip', at: [188, 279] }, shadowX: 190,
    props: [{ type: 'mat', x: 92, w: 190 }],
    ikArm: { N: { at: [250, 284], pref: [-1, 0.6] }, F: { at: [245, 282], pref: [-1, 0.6] } },
    cues: [
      'Лягте на живот, предплечья на коврике, локти под плечами.',
      'Мягко поднимите грудь, таз остаётся на полу.',
      'Плечи опущены, шея длинная, взгляд вперёд.',
      'Почувствуйте, как вытягивается живот. Дышите глубоко.',
    ],
    mistakes: ['Боль или зажим в пояснице', 'Плечи поднимаются к ушам', 'Голова запрокинута'],
    frames: hold2(sph(0), sph(1)),
  };
  function sph(k) {
    return { torso: 98 + 2 * k, spine: 42 + 5 * k, head: 158 + 4 * k, thN: -90, shN: -90, ftN: -90, thF: -90, shF: -90, ftF: -90, ikaN: 1, ikaF: 1, hdN: 90, hdF: 90 };
  }

  /* Мышцы: [основные, помогающие]. */
  const WORK = {
    treadmill: [['glutes', 'calves'], ['hams', 'quads']],
    elliptical: [['glutes', 'quads'], ['hams', 'calves', 'delts']],
    bike: [['quads', 'glutes'], ['hams', 'calves']],
    bikehiit: [['quads', 'glutes'], ['hams', 'calves']],
    hipthrust: [['glutes'], ['hams', 'quads', 'abs']],
    kickback: [['glutes'], ['hams', 'abs']],
    cableabd: [['glutes'], ['obliques']],
    slrdl: [['glutes', 'hams'], ['lowback', 'calves']],
    pullthrough: [['glutes', 'hams'], ['lowback', 'abs']],
    revlunge: [['glutes', 'quads'], ['hams', 'adductors', 'calves']],
    sumo: [['glutes', 'adductors'], ['quads', 'abs']],
    sglbridge: [['glutes'], ['hams', 'abs']],
    donkey: [['glutes'], ['hams', 'abs']],
    sidehip: [['glutes'], ['obliques']],
    deadbug: [['abs'], ['obliques', 'hipflex']],
    legraise: [['abs'], ['hipflex', 'obliques']],
    bicycle: [['abs', 'obliques'], ['hipflex']],
    climber: [['abs'], ['obliques', 'hipflex', 'delts', 'quads']],
    cablecrunch: [['abs'], ['obliques']],
    figure4: [['glutes'], []],
    sphinx: [['abs'], ['hipflex']],
  };
  Object.keys(WORK).forEach((id) => { NEW[id].muscles = WORK[id][0]; NEW[id].help = WORK[id][1]; });
  NEW.figure4.stretch = NEW.sphinx.stretch = true;
  ['kickback', 'cableabd', 'slrdl', 'revlunge', 'sglbridge', 'donkey', 'sidehip', 'figure4'].forEach((id) => { NEW[id].side = 'N'; });
  Object.keys(NEW).forEach((id) => { NEW[id].id = id; NEW[id].track = 'shape'; EX[id] = NEW[id]; });

  /* Программа. Вложенный массив — слот с чередованием: на каждом следующем круге
   * берётся другое упражнение. Главные упражнения не меняются, чтобы рос рабочий вес. */
  const warm = [1, 300, 0];
  Object.assign(PROGRAM, {
    G1: { track: 'shape', label: '1', title: 'Ягодицы и низ живота',
      list: ['bike', 'hipthrust', ['stepup', 'revlunge'], ['kickback', 'donkey'], ['legraise', 'cablecrunch'], ['deadbug', 'plank'], ['treadmill', 'elliptical']],
      doses: { bike: warm, plank: [3, 40, 30] } },
    G2: { track: 'shape', label: '2', title: 'Линия бедра и талия',
      list: ['elliptical', ['slrdl', 'pullthrough'], 'sumo', ['cableabd', 'sidehip'], ['bicycle', 'climber'], 'sideplank', ['bike', 'treadmill']],
      doses: { elliptical: warm } },
    G3: { track: 'shape', label: '3', title: 'Круг на всё: ягодицы, живот, кардио',
      list: ['treadmill', 'hipthrust', ['revlunge', 'stepup'], ['sidehip', 'cableabd'], ['cablecrunch', 'legraise'], ['climber', 'bicycle'], ['bikehiit', 'elliptical']],
      doses: { treadmill: warm } },
    GP: { track: 'shape', title: 'Пресс и талия', extra: true, minutes: 9, hint: 'На коврике, в любой свободный день',
      list: ['deadbug', 'legraise', 'bicycle', 'sideplank'],
      doses: { deadbug: [2, 8, 20], legraise: [2, 12, 20], bicycle: [2, 30, 20], sideplank: [1, 30, 0] } },
    GB: { track: 'shape', title: 'Ягодицы на коврике', extra: true, minutes: 13, hint: 'Можно дома, без тренажёров',
      list: ['sglbridge', 'donkey', 'sidehip'],
      doses: { sglbridge: [2, 12, 20], donkey: [2, 15, 20], sidehip: [2, 15, 20] } },
    GC: { track: 'shape', title: 'Кардио в горку', extra: true, minutes: 30, hint: 'В день без силовой и без игры',
      list: ['treadmill'], doses: { treadmill: [1, 1800, 0] } },
    GZ: { track: 'shape', title: 'Заминка', extra: true, cool: true, minutes: 5, hint: 'Растяжка ягодиц, бёдер и живота',
      list: ['hipflexor', 'hamstring', 'figure4', 'sphinx'],
      doses: { hipflexor: [1, 25, 0], hamstring: [1, 25, 0], figure4: [1, 30, 0], sphinx: [1, 30, 0] } },
  });
  /* Упражнения слота на круге round (0, 1, 2…); без round — все варианты. */
  function planList(key, round) {
    const l = PROGRAM[key].list;
    return round == null ? l.flat() : l.map((x) => (Array.isArray(x) ? x[round % x.length] : x));
  }
  const TRACKS = {
    pickle: { id: 'pickle', name: 'Пиклбол', order: window.PG.ORDER, cool: 'Z' },
    shape: { id: 'shape', name: 'Силуэт', order: ['G1', 'G2', 'G3'], cool: 'GZ' },
  };
  Object.assign(window.PG, { planList, TRACKS });
})();
