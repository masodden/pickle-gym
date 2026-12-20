/* Pickle Gym — упражнения и программа.
 * scheme: [подходы, повторы или секунды, отдых в секундах] для уровня «нормально».
 * kg: стартовый вес [профиль «мужской», профиль «женский»]; null — свой вес.
 */
(function () {
  'use strict';

  const EX = {};

  EX.march = {
    name: 'Марш на месте',
    short: 'Разминка',
    equip: 'Без инвентаря',
    type: 'time', scheme: [1, 90, 0], kg: null,
    anchor: { joint: 'hip', at: [200, 200] }, shadowX: 205,
    cues: [
      'Встаньте прямо, плечи расслаблены.',
      'Поднимайте колени до уровня пояса, по очереди.',
      'Руки работают как при ходьбе: противоположная рука вперёд.',
      'Дышите свободно, темп бодрый.',
    ],
    mistakes: ['Сутулая спина', 'Слишком низкие колени'],
    frames: [
      { d: 0.38, p: { thN: 70, shN: -5, uaN: -30, faN: -10, uaF: 30, faF: 70 } },
      { d: 0.32, p: {} },
      { d: 0.38, p: { thF: 70, shF: -5, uaN: 30, faN: 70, uaF: -30, faF: -10 } },
      { d: 0.32, p: {} },
    ],
  };

  EX.goblet = {
    name: 'Гоблет-присед',
    short: 'Ноги, ягодицы',
    equip: 'Гантель',
    type: 'reps', scheme: [3, 10, 90], kg: [10, 6],
    anchor: { joint: 'ankleN', at: [200, 286] }, shadowX: 200,
    tool: { goblet: true },
    cues: [
      'Держите гантель вертикально у груди, локти вниз.',
      'Стопы чуть шире плеч, носки слегка развёрнуты.',
      'Садитесь вниз и назад, будто на стул, спина прямая.',
      'Опуститесь, пока бёдра не станут параллельны полу.',
      'Встаньте, отталкиваясь всей стопой.',
    ],
    mistakes: ['Пятки отрываются от пола', 'Колени заваливаются внутрь', 'Круглая спина'],
    frames: [
      { d: 0.4, hold: true, p: { uaN: 18, faN: 160, hdN: 170, uaF: 14, faF: 158, hdF: 168 } },
      { d: 1.6, p: { uaN: 18, faN: 160, hdN: 170, uaF: 14, faF: 158, hdF: 168 } },
      { d: 0.3, hold: true, p: { torso: 150, head: 165, thN: 80, shN: -30, thF: 78, shF: -30, uaN: -10, faN: 132, hdN: 140, uaF: -14, faF: 130, hdF: 138 } },
      { d: 1.2, p: { torso: 150, head: 165, thN: 80, shN: -30, thF: 78, shF: -30, uaN: -10, faN: 132, hdN: 140, uaF: -14, faF: 130, hdF: 138 } },
    ],
  };

  EX.rdl = {
    name: 'Румынская тяга',
    short: 'Задняя поверхность бедра, спина',
    equip: 'Две гантели',
    type: 'reps', scheme: [3, 10, 90], kg: [8, 5], pair: true,
    anchor: { joint: 'ankleN', at: [190, 286] }, shadowX: 195,
    tool: { dbN: true, dbF: true },
    cues: [
      'Гантели в опущенных руках, колени чуть согнуты.',
      'Отводите таз назад, корпус наклоняется сам.',
      'Гантели скользят вдоль ног, спина прямая.',
      'Остановитесь, когда почувствуете натяжение задней поверхности бедра.',
      'Вернитесь, толкая таз вперёд.',
    ],
    mistakes: ['Круглая спина', 'Приседание вместо наклона', 'Гантели далеко от ног'],
    frames: [
      { d: 0.4, hold: true, p: { thN: 5, shN: -5, thF: 5, shF: -5, uaN: 0, faN: 0, uaF: 0, faF: 0 } },
      { d: 1.8, p: { thN: 5, shN: -5, thF: 5, shF: -5, uaN: 0, faN: 0, uaF: 0, faF: 0 } },
      { d: 0.3, hold: true, p: { torso: 118, head: 128, thN: 28, shN: -6, thF: 28, shF: -6, uaN: -6, faN: -6, hdN: -6, uaF: -6, faF: -6, hdF: -6 } },
      { d: 1.3, p: { torso: 118, head: 128, thN: 28, shN: -6, thF: 28, shF: -6, uaN: -6, faN: -6, hdN: -6, uaF: -6, faF: -6, hdF: -6 } },
    ],
  };

  EX.pulldown = {
    name: 'Тяга верхнего блока',
    short: 'Широчайшие, бицепс',
    equip: 'Блочная рама',
    type: 'reps', scheme: [3, 12, 60], kg: [25, 15],
    anchor: { joint: 'hip', at: [180, 246] }, shadowX: 190,
    props: [
      { type: 'post', x: 112, y: 92, px: 190, py: 98 },
      { type: 'box', x: 148, y: 254, w: 56 },
      { type: 'pad', x: 210, y: 228, w: 28 },
    ],
    tool: { cable: { from: [190, 98], hand: 'mid' }, bar: true },
    cues: [
      'Сядьте, зафиксируйте бёдра под валиком.',
      'Возьмитесь за рукоять чуть шире плеч.',
      'Сначала опустите лопатки вниз, потом тяните локти к рёбрам.',
      'Рукоять к верхней части груди, корпус слегка отклонён.',
      'Плавно верните вверх, полностью выпрямив руки.',
    ],
    mistakes: ['Раскачивание корпусом', 'Тяга за голову', 'Плечи поднимаются к ушам'],
    frames: [
      { d: 0.4, hold: true, p: { thN: 90, shN: 0, thF: 90, shF: 0, uaN: 172, faN: 176, uaF: 170, faF: 174 } },
      { d: 1.2, p: { thN: 90, shN: 0, thF: 90, shF: 0, uaN: 172, faN: 176, uaF: 170, faF: 174 } },
      { d: 0.4, hold: true, p: { torso: 192, head: 185, thN: 90, shN: 0, thF: 90, shF: 0, uaN: -20, faN: 150, uaF: -24, faF: 148 } },
      { d: 1.8, p: { torso: 192, head: 185, thN: 90, shN: 0, thF: 90, shF: 0, uaN: -20, faN: 150, uaF: -24, faF: 148 } },
    ],
  };

  EX.dbrow = {
    name: 'Тяга гантели в наклоне',
    short: 'Спина, задняя дельта',
    equip: 'Гантель, скамья',
    type: 'reps', scheme: [3, 10, 60], kg: [10, 5], perSide: true,
    anchor: { joint: 'hip', at: [170, 205] }, shadowX: 200,
    props: [{ type: 'bench', x: 138, y: 241, w: 150 }],
    tool: { dbN: true },
    cues: [
      'Колено и ладонь одной стороны на скамье, спина параллельна полу.',
      'Гантель в свободной руке, рука выпрямлена.',
      'Тяните локоть вверх и назад к поясу.',
      'Вверху сведите лопатку, задержитесь на секунду.',
      'Медленно опустите гантель.',
    ],
    mistakes: ['Поворот корпуса', 'Рывок всем телом', 'Локоть уходит в сторону'],
    frames: [
      { d: 0.3, hold: true, p: base_row({ uaN: 0, faN: 0, hdN: 0 }) },
      { d: 1.1, p: base_row({ uaN: 0, faN: 0, hdN: 0 }) },
      { d: 0.6, hold: true, p: base_row({ uaN: -96, faN: 0, hdN: 0 }) },
      { d: 1.6, p: base_row({ uaN: -96, faN: 0, hdN: 0 }) },
    ],
  };
  function base_row(o) {
    return Object.assign({
      torso: 95, head: 100,
      thN: -8, shN: -8, ftN: 90,
      thF: 37, shF: -90, ftF: -100,
      uaF: 45, faF: 50, hdF: 90,
    }, o);
  }

  EX.bridge = {
    name: 'Ягодичный мостик',
    short: 'Ягодицы, кор',
    equip: 'Коврик',
    type: 'reps', scheme: [3, 12, 60], kg: null,
    anchor: { joint: 'ankleN', at: [275, 284] }, shadowX: 230,
    props: [{ type: 'mat', x: 145, w: 170 }],
    cues: [
      'Лягте на спину, стопы на полу у таза, руки вдоль тела.',
      'Напрягите пресс и ягодицы.',
      'Поднимите таз до прямой линии от плеч до колен.',
      'Задержитесь на секунду вверху.',
      'Медленно опустите таз.',
    ],
    mistakes: ['Прогиб в пояснице', 'Упор в шею', 'Колени разъезжаются'],
    frames: [
      { d: 0.3, hold: true, p: bridge({ torso: -90, head: -90, thN: 145, shN: 10, thF: 145, shF: 10 }) },
      { d: 1.0, p: bridge({ torso: -90, head: -90, thN: 145, shN: 10, thF: 145, shF: 10 }) },
      { d: 1.0, hold: true, p: bridge({ torso: -63, head: -76, thN: 108, shN: 0, thF: 108, shF: 0 }) },
      { d: 1.3, p: bridge({ torso: -63, head: -76, thN: 108, shN: 0, thF: 108, shF: 0 }) },
    ],
  };
  function bridge(o) {
    return Object.assign({ uaN: 90, faN: 90, hdN: 90, uaF: 90, faF: 90, hdF: 90, ftN: 90, ftF: 90 }, o);
  }

  EX.pallof = {
    name: 'Паллоф-пресс',
    short: 'Кор, антиротация',
    equip: 'Блок на уровне груди',
    type: 'reps', scheme: [3, 10, 45], kg: [5, 2.5], perSide: true,
    anchor: { joint: 'hip', at: [200, 200] }, shadowX: 200,
    /* Вид сбоку: руки уходят вперёд. Блок стоит сбоку от человека, то есть «в глубине» за корпусом;
     * схема сверху в углу показывает, откуда тянет трос. */
    props: [{ type: 'post', x: 196, y: 96, px: 201, py: 166, depth: true }, { type: 'top', x: 92, y: 118 }],
    grip: { off: [0, 0], pref: [0, 1] },
    tool: { cable: { from: [201, 166], hand: 'mid', back: true } },
    cues: [
      'Встаньте боком к блоку, рукоять у груди двумя руками.',
      'Ноги на ширине плеч, колени слегка согнуты.',
      'Выжмите руки прямо вперёд от груди. Блок тянет вбок, а корпус не поворачивается.',
      'Задержитесь на 2 секунды с прямыми руками.',
      'Медленно верните рукоять к груди.',
    ],
    mistakes: ['Корпус поворачивается к блоку', 'Задержка дыхания', 'Слишком большой вес'],
    frames: [
      { d: 0.3, hold: true, p: pallof({ uaN: -8, faN: 125, hdN: 100 }) },
      { d: 1.0, p: pallof({ uaN: -8, faN: 125, hdN: 100 }) },
      { d: 2.0, hold: true, p: pallof({ uaN: 84, faN: 86, hdN: 92 }) },
      { d: 1.0, p: pallof({ uaN: 84, faN: 86, hdN: 92 }) },
    ],
  };
  function pallof(o) {
    return Object.assign({ thN: 8, shN: -8, thF: 6, shF: -6 }, o);
  }
  /* Копирует позу ближней руки на дальнюю зеркально (для вида спереди). */
  function mirror(o) {
    const r = Object.assign({}, o);
    ['ua', 'fa', 'hd'].forEach((k) => { if (o[k + 'N'] != null) r[k + 'F'] = -o[k + 'N']; });
    ['sua', 'sfa', 'shd'].forEach((k) => { if (o[k + 'N'] != null) r[k + 'F'] = o[k + 'N']; });
    return r;
  }

  const wristBase = {
    torso: 145, head: 160,
    thN: 90, shN: 0, thF: 90, shF: 0,
    uaN: -12, faN: 90, uaF: -12, faF: 90, hdF: 90,
  };
  EX.wristecc = {
    name: 'Эксцентрическое разгибание запястья',
    short: 'Локоть теннисиста, предплечье',
    equip: 'Лёгкая гантель, скамья',
    type: 'reps', scheme: [3, 15, 30], kg: [2, 1], perSide: true,
    levels: { easy: [2, 12, 40], hard: [3, 15, 30] },
    anchor: { joint: 'hip', at: [150, 246] }, shadowX: 190,
    view: [118, 158, 175, 140],
    props: [{ type: 'bench', x: 86, y: 253, w: 110 }],
    tool: { dbN: true },
    cues: [
      'Сядьте, предплечье на бедре ладонью вниз, кисть свисает за коленом.',
      'Поднимите кисть с гантелью, помогая второй рукой.',
      'Уберите помогающую руку.',
      'Медленно опускайте кисть 4 секунды.',
      'Лёгкая боль до 3 из 10 допустима, сильная — стоп.',
    ],
    mistakes: ['Быстрое опускание', 'Предплечье отрывается от бедра', 'Слишком тяжёлая гантель'],
    frames: [
      { d: 0.2, hold: true, p: Object.assign({ hdN: 30 }, wristBase) },
      { d: 0.9, p: Object.assign({ hdN: 30 }, wristBase) },
      { d: 0.5, hold: true, p: Object.assign({ hdN: 140 }, wristBase) },
      { d: 4.0, p: Object.assign({ hdN: 140 }, wristBase) },
    ],
  };

  EX.wristiso = {
    name: 'Удержание разгибателей запястья',
    short: 'Локоть теннисиста, изометрия',
    equip: 'Лёгкая гантель, скамья',
    type: 'time', scheme: [4, 30, 30], kg: [2, 1], perSide: true,
    levels: { easy: [3, 20, 30], hard: [4, 40, 30] },
    anchor: { joint: 'hip', at: [150, 246] }, shadowX: 190,
    view: [118, 158, 175, 140],
    props: [{ type: 'bench', x: 86, y: 253, w: 110 }],
    tool: { dbN: true },
    cues: [
      'Положение как в предыдущем упражнении.',
      'Удерживайте кисть чуть выше горизонтали.',
      'Не двигайтесь, дышите ровно.',
      'Напряжение умеренное, без резкой боли.',
    ],
    mistakes: ['Кисть опускается', 'Задержка дыхания'],
    frames: [
      { d: 1.5, p: Object.assign({ hdN: 104 }, wristBase) },
      { d: 1.5, p: Object.assign({ hdN: 99 }, wristBase) },
    ],
  };


  /* ===================== Тренировка B ===================== */

  EX.armcircles = {
    name: 'Круги руками',
    short: 'Разминка плеч',
    equip: 'Без инвентаря',
    type: 'time', scheme: [1, 60, 0], kg: null,
    anchor: { joint: 'hip', at: [200, 200] }, shadowX: 200,
    cues: [
      'Встаньте прямо, ноги на ширине плеч.',
      'Большие круги прямыми руками вперёд, затем столько же назад.',
      'Плечи опущены, корпус не раскачивается.',
      'Начните с небольшой амплитуды и постепенно увеличивайте.',
    ],
    mistakes: ['Резкие рывки', 'Плечи поднимаются к ушам'],
    frames: [0, 90, 180, 270, 360, 270, 180, 90].map((a) => ({ d: 0.36, p: circ(a) })),
  };
  function circ(a) {
    return { uaN: a, faN: a, hdN: a, uaF: a - 8, faF: a - 8, hdF: a - 8, thN: 3, shN: -3, thF: -3, shF: 3 };
  }
  function front_stand(o) {
    return Object.assign({ thN: 8, shN: 4, thF: -8, shF: -4, ftN: 70, ftF: -70, sftN: 0.6, sftF: 0.6 }, o);
  }

  EX.splitsquat = {
    name: 'Болгарский сплит-присед',
    short: 'Ноги, ягодицы, баланс',
    equip: 'Гантели, скамья',
    type: 'reps', scheme: [3, 8, 90], kg: [6, 3], pair: true, perSide: true,
    anchor: { joint: 'ankleN', at: [230, 286] }, shadowX: 200,
    props: [{ type: 'bench', x: 92, y: 250, w: 70 }],
    ik: { F: { at: [153, 243], bend: 1 } },
    tool: { dbN: true, dbF: true },
    cues: [
      'Встаньте спиной к скамье, носок задней ноги положите на скамью.',
      'Передняя нога в большом шаге от скамьи.',
      'Опускайтесь вертикально вниз, пока заднее колено почти не коснётся пола.',
      'Колено передней ноги смотрит туда же, куда носок.',
      'Встаньте, толкаясь пяткой передней ноги.',
    ],
    mistakes: ['Колено уходит внутрь', 'Слишком короткий шаг', 'Корпус падает вперёд'],
    frames: [
      { d: 0.4, hold: true, p: { thN: 22, shN: -10, ftN: 90, ftF: -75, ikF: 1, uaN: 0, faN: 0, uaF: 0, faF: 0 } },
      { d: 1.6, p: { thN: 22, shN: -10, ftN: 90, ftF: -75, ikF: 1, uaN: 0, faN: 0, uaF: 0, faF: 0 } },
      { d: 0.3, hold: true, p: { torso: 172, thN: 78, shN: -22, ftN: 90, ftF: -75, ikF: 1, uaN: 2, faN: 0, uaF: 2, faF: 0 } },
      { d: 1.3, p: { torso: 172, thN: 78, shN: -22, ftN: 90, ftF: -75, ikF: 1, uaN: 2, faN: 0, uaF: 2, faF: 0 } },
    ],
  };

  EX.calfraise = {
    name: 'Подъём на носок одной ногой',
    short: 'Икры, ахилл',
    equip: 'Ступенька',
    type: 'reps', scheme: [3, 12, 45], kg: null, perSide: true,
    anchor: { joint: 'toeN', at: [226, 262] }, shadowX: 220, ground: 290,
    props: [{ type: 'step', x: 215, y: 266, w: 52 }, { type: 'post', x: 274, y: 120, px: 278, py: 120 }],
    cues: [
      'Встаньте носком одной ноги на край ступеньки, пятка свисает.',
      'Придерживайтесь рукой за опору для равновесия.',
      'Медленно опустите пятку ниже ступеньки.',
      'Поднимитесь на носок как можно выше, задержитесь на секунду.',
      'Опускайтесь медленно, 3 секунды.',
    ],
    mistakes: ['Быстрое опускание', 'Сгибание колена', 'Неполная амплитуда'],
    frames: [
      { d: 0.3, hold: true, p: calf({ ftN: 110 }) },
      { d: 1.0, p: calf({ ftN: 110 }) },
      { d: 0.8, hold: true, p: calf({ ftN: 52 }) },
      { d: 2.2, p: calf({ ftN: 52 }) },
    ],
  };
  function calf(o) {
    return Object.assign({ thF: 14, shF: -75, ftF: 20, uaN: 60, faN: 78, uaF: 8, faF: 4 }, o);
  }

  EX.inclinepress = {
    name: 'Жим гантелей на наклонной скамье',
    short: 'Грудь, передняя дельта, трицепс',
    equip: 'Гантели, наклонная скамья',
    type: 'reps', scheme: [3, 10, 90], kg: [10, 4], pair: true,
    anchor: { joint: 'hip', at: [196, 238] }, shadowX: 190,
    props: [
      { type: 'line', x1: 186, y1: 254, x2: 128, y2: 196, w: 12 },
      { type: 'box', x: 168, y: 250, w: 52 },
    ],
    tool: { dbN: true, dbF: true },
    cues: [
      'Сядьте на скамью с наклоном 30–45 градусов, лопатки сведены.',
      'Гантели у плеч, локти под углом примерно 45 градусов к корпусу.',
      'Выжмите гантели вверх над грудью.',
      'Медленно опустите до уровня груди.',
      'Стопы стоят на полу, поясница прижата.',
    ],
    mistakes: ['Локти разведены в стороны на 90°', 'Отрыв таза', 'Удар гантелями вверху'],
    frames: [
      { d: 0.3, hold: true, p: press({ uaN: 15, faN: 180, uaF: 11, faF: 178 }) },
      { d: 1.1, p: press({ uaN: 15, faN: 180, uaF: 11, faF: 178 }) },
      { d: 0.4, hold: true, p: press({ uaN: 174, faN: 176, uaF: 170, faF: 174 }) },
      { d: 1.8, p: press({ uaN: 174, faN: 176, uaF: 170, faF: 174 }) },
    ],
  };
  function press(o) {
    return Object.assign({ torso: 225, head: 215, thN: 85, shN: 0, thF: 85, shF: 0 }, o);
  }

  EX.facepull = {
    name: 'Тяга каната к лицу',
    short: 'Задняя дельта, ротаторы, лопатки',
    equip: 'Блок, канат',
    type: 'reps', scheme: [3, 15, 60], kg: [10, 5],
    anchor: { joint: 'ankleN', at: [180, 286] }, shadowX: 190,
    props: [{ type: 'post', x: 318, y: 60, px: 312, py: 128 }],
    tool: { cable: { from: [312, 128], hand: 'mid' } },
    cues: [
      'Блок на уровне лица, канат хватом сверху.',
      'Отойдите на шаг, руки вытянуты вперёд.',
      'Тяните канат к лицу, разводя концы в стороны.',
      'Локти высоко, в конце кисти у ушей, лопатки сведены.',
      'Медленно верните руки вперёд.',
    ],
    mistakes: ['Локти опускаются', 'Отклонение корпуса назад', 'Слишком большой вес'],
    frames: [
      { d: 0.3, hold: true, p: { torso: 176, thN: 6, shN: -6, thF: -6, shF: 0, uaN: 100, faN: 98, uaF: 98, faF: 96 } },
      { d: 1.0, p: { torso: 176, thN: 6, shN: -6, thF: -6, shF: 0, uaN: 100, faN: 98, uaF: 98, faF: 96 } },
      { d: 0.8, hold: true, p: { torso: 178, thN: 6, shN: -6, thF: -6, shF: 0, uaN: -95, suaN: 0.45, faN: 172, uaF: -97, suaF: 0.45, faF: 170 } },
      { d: 1.6, p: { torso: 178, thN: 6, shN: -6, thF: -6, shF: 0, uaN: -95, suaN: 0.45, faN: 172, uaF: -97, suaF: 0.45, faF: 170 } },
    ],
  };

  EX.sideplank = {
    name: 'Боковая планка',
    short: 'Косые мышцы, кор',
    equip: 'Коврик',
    type: 'time', scheme: [3, 30, 30], kg: null, perSide: true, front: true,
    levels: { easy: [2, 20, 40], hard: [3, 45, 30] },
    anchor: { joint: 'elbowF', at: [140, 284] }, shadowX: 200,
    props: [{ type: 'mat', x: 110, w: 200 }],
    cues: [
      'Лягте на бок, локоть точно под плечом.',
      'Ноги прямые, стопы друг на друге.',
      'Поднимите таз: тело — прямая линия от головы до пят.',
      'Верхняя рука на поясе или вверх.',
      'Держите, дыша ровно.',
    ],
    mistakes: ['Таз провисает', 'Плечо уходит к уху', 'Корпус заваливается вперёд'],
    frames: [
      { d: 1.6, p: splank({ torso: -102, thN: 78, shN: 78, thF: 78, shF: 78 }) },
      { d: 1.6, p: splank({ torso: -100, thN: 80, shN: 77, thF: 80, shF: 77 }) },
    ],
  };
  function splank(o) {
    return Object.assign({ head: -100, uaF: 0, faF: 90, sfaF: 0.45, hdF: 90, shdF: 0.6, uaN: 175, faN: 178, ftN: -10, ftF: -10, sftN: 0.5, sftF: 0.5 }, o);
  }

  EX.revcrunch = {
    name: 'Обратные скручивания',
    short: 'Пресс, нижняя часть',
    equip: 'Коврик или скамья для пресса',
    type: 'reps', scheme: [3, 12, 45], kg: null,
    anchor: { joint: 'shoulder', at: [160, 279] }, shadowX: 200,
    props: [{ type: 'mat', x: 120, w: 170 }],
    cues: [
      'Лягте на спину, руки вдоль тела, ноги согнуты под 90°.',
      'Напрягите пресс, прижмите поясницу.',
      'Подкрутите таз, подтягивая колени к груди.',
      'Таз слегка отрывается от пола.',
      'Медленно вернитесь, не бросая ноги.',
    ],
    mistakes: ['Рывок ногами', 'Прогиб в пояснице', 'Упор руками'],
    frames: [
      { d: 0.3, hold: true, p: rcr({ torso: -90, thN: 178, shN: 90, thF: 178, shF: 90 }) },
      { d: 1.0, p: rcr({ torso: -90, thN: 178, shN: 90, thF: 178, shF: 90 }) },
      { d: 0.5, hold: true, p: rcr({ torso: -76, thN: 220, shN: 140, thF: 220, shF: 140 }) },
      { d: 1.4, p: rcr({ torso: -76, thN: 220, shN: 140, thF: 220, shF: 140 }) },
    ],
  };
  function rcr(o) {
    return Object.assign({ head: -90, uaN: 90, faN: 90, hdN: 90, uaF: 90, faF: 90, hdF: 90, ftN: 160, ftF: 160 }, o);
  }

  EX.extrot = {
    name: 'Наружная ротация на блоке',
    short: 'Плечо, вращательная манжета',
    equip: 'Блок на уровне пояса, полотенце',
    type: 'reps', scheme: [3, 12, 30], kg: [2.5, 1.25], perSide: true, front: true,
    anchor: { joint: 'hip', at: [200, 200] }, shadowX: 200,
    props: [{ type: 'post', x: 92, y: 110, px: 104, py: 181 }],
    tool: { cable: { from: [104, 181], hand: 'N' } },
    cues: [
      'Встаньте боком к блоку, рабочая рука дальняя от него.',
      'Полотенце между локтем и боком, локоть согнут под 90°.',
      'Начало: предплечье лежит поперёк живота.',
      'Поверните предплечье наружу, как дверь на петле. Локоть остаётся у бока.',
      'Медленно верните назад к животу.',
    ],
    mistakes: ['Локоть отходит от корпуса', 'Поворот всем телом', 'Слишком большой вес'],
    frames: [
      { d: 0.3, hold: true, p: er(-90, 0.85) },
      { d: 0.45, p: er(-90, 0.85) },
      { d: 0.06, p: er(-90, 0.06) },
      { d: 0.5, p: er(90, 0.06) },
      { d: 0.5, hold: true, p: er(90, 0.62) },
      { d: 0.8, p: er(90, 0.62) },
      { d: 0.06, p: er(90, 0.06) },
      { d: 0.7, p: er(-90, 0.06) },
    ],
  };
  /* Вид спереди: предплечье поперёк живота (-90) → вперёд (укорочено) → наружу (+90). */
  function er(a, k) {
    return front_stand({ uaN: 3, faN: a, sfaN: k, hdN: a, shdN: Math.max(0.35, k), uaF: -4, faF: -2, thN: 6, shN: 0, thF: -6, shF: 0 });
  }

  /* ===================== Тренировка C ===================== */

  EX.stepup = {
    name: 'Зашагивания на скамью',
    short: 'Ноги, ягодицы, баланс',
    equip: 'Гантели, низкая скамья',
    type: 'reps', scheme: [3, 8, 60], kg: [6, 3], pair: true, perSide: true,
    anchor: { joint: 'ankleN', at: [222, 252] }, shadowX: 200,
    props: [{ type: 'step', x: 196, y: 257, w: 70 }],
    ik: { F: { at: [176, 286], bend: 1 } },
    tool: { dbN: true, dbF: true },
    cues: [
      'Поставьте одну стопу на скамью целиком.',
      'Перенесите вес на эту ногу, корпус чуть вперёд.',
      'Поднимитесь, выпрямив ногу на скамье, вторую подтяните коленом вверх.',
      'Опуститесь медленно, сначала свободной ногой.',
      'Толкайтесь ногой на скамье, а не нижней.',
    ],
    mistakes: ['Толчок нижней ногой', 'Колено уходит внутрь', 'Слишком высокая скамья'],
    frames: [
      { d: 0.3, hold: true, p: { torso: 165, thN: 80, shN: -12, ikF: 1, uaN: 2, faN: 0, uaF: 2, faF: 0 } },
      { d: 1.3, p: { torso: 165, thN: 80, shN: -12, ikF: 1, uaN: 2, faN: 0, uaF: 2, faF: 0 } },
      { d: 0.5, hold: true, p: { torso: 180, thN: 0, shN: 0, thF: 80, shF: 0, ikF: 0, uaN: 0, faN: 0, uaF: 0, faF: 0 } },
      { d: 1.4, p: { torso: 180, thN: 0, shN: 0, thF: 80, shF: 0, ikF: 0, uaN: 0, faN: 0, uaF: 0, faF: 0 } },
    ],
  };

  EX.latlunge = {
    name: 'Боковые выпады',
    short: 'Ноги, приводящие мышцы, движение в стороны',
    equip: 'Без инвентаря или гантель',
    type: 'reps', scheme: [3, 8, 60], kg: null, perSide: true, front: true,
    anchor: { joint: 'ankleF', at: [150, 286] }, shadowX: 200,
    ik: { N: { at: [250, 286], bend: 0, out: 1 } },
    cues: [
      'Встаньте в широкую стойку, носки чуть врозь.',
      'Отведите таз назад и в сторону, сгибая одну ногу.',
      'Вторая нога прямая, обе стопы на полу.',
      'Колено над стопой, спина прямая.',
      'Оттолкнитесь и вернитесь в центр.',
    ],
    mistakes: ['Пятка отрывается', 'Колено уходит за носок внутрь', 'Круглая спина'],
    frames: [
      { d: 0.3, hold: true, p: lat({ thF: -30, shF: -30, torso: 180 }) },
      { d: 1.2, p: lat({ thF: -30, shF: -30, torso: 180 }) },
      { d: 0.4, hold: true, p: lat({ thF: -55, shF: -55, torso: 176, head: 178 }) },
      { d: 1.1, p: lat({ thF: -55, shF: -55, torso: 176, head: 178 }) },
    ],
  };
  /* Ладони сцеплены у груди, локти вниз. */
  function latArms() { return mirror({ uaN: 12, faN: -140, sfaN: 0.7, hdN: -100, shdN: 0.6 }); }
  function lat(o) {
    return Object.assign({ ikN: 1, ftN: 70, ftF: -70, sftN: 0.6, sftF: 0.6 }, latArms(), o);
  }

  EX.seatedrow = {
    name: 'Тяга нижнего блока сидя',
    short: 'Середина спины, лопатки',
    equip: 'Блок',
    type: 'reps', scheme: [3, 12, 60], kg: [25, 12.5],
    anchor: { joint: 'hip', at: [170, 262] }, shadowX: 200,
    props: [{ type: 'box', x: 140, y: 270, w: 50 }, { type: 'post', x: 300, y: 150, px: 296, py: 256 }, { type: 'line', x1: 264, y1: 289, x2: 261, y2: 254, w: 6 }],
    tool: { cable: { from: [296, 256], hand: 'mid' } },
    cues: [
      'Сядьте, стопы упираются в платформу, колени слегка согнуты.',
      'Спина прямая, грудь вперёд.',
      'Тяните рукоять к животу, сводя лопатки.',
      'Локти скользят вдоль корпуса.',
      'Медленно верните руки вперёд, не сутулясь.',
    ],
    mistakes: ['Раскачивание корпусом', 'Круглая спина', 'Плечи к ушам'],
    frames: [
      { d: 0.3, hold: true, p: row({ torso: 172, uaN: 82, faN: 86, uaF: 80, faF: 84 }) },
      { d: 1.1, p: row({ torso: 172, uaN: 82, faN: 86, uaF: 80, faF: 84 }) },
      { d: 0.6, hold: true, p: row({ torso: 182, uaN: -30, faN: 82, uaF: -34, faF: 80 }) },
      { d: 1.6, p: row({ torso: 182, uaN: -30, faN: 82, uaF: -34, faF: 80 }) },
    ],
  };
  function row(o) {
    return Object.assign({ head: 180, thN: 82, shN: 72, ftN: 170, thF: 82, shF: 72, ftF: 170 }, o);
  }

  EX.woodchop = {
    name: '«Дровосек» сверху вниз',
    short: 'Кор, ротация корпуса',
    equip: 'Верхний блок, рукоять',
    type: 'reps', scheme: [3, 10, 45], kg: [7.5, 5], perSide: true, front: true,
    anchor: { joint: 'ankleF', at: [160, 286] }, shadowX: 200,
    ik: { N: { at: [244, 286], bend: 0, out: 1 } }, grip: { off: [-3, 3], pref: [-0.4, 1] },
    props: [{ type: 'post', x: 318, y: 70, px: 300, py: 78 }],
    tool: { cable: { from: [300, 78], hand: 'mid' } },
    cues: [
      'Встаньте боком к блоку, ноги шире плеч.',
      'Возьмите рукоять двумя руками над плечом со стороны блока.',
      'Тяните по диагонали вниз к противоположному колену.',
      'Поворачивайтесь корпусом и бёдрами, руки почти прямые.',
      'Медленно верните рукоять вверх.',
    ],
    mistakes: ['Тяга только руками', 'Круглая спина', 'Слишком быстрый возврат'],
    frames: [
      { d: 0.3, hold: true, p: chop({ torso: 172, thF: -16, shF: -16, uaN: 150, faN: 152, uaF: 112, faF: 140 }) },
      { d: 0.9, p: chop({ torso: 172, thF: -16, shF: -16, uaN: 150, faN: 152, uaF: 112, faF: 140 }) },
      { d: 0.4, hold: true, p: chop({ torso: 190, thF: -24, shF: -10, uaN: -42, faN: -40, uaF: -16, faF: -40 }) },
      { d: 1.6, p: chop({ torso: 190, thF: -24, shF: -10, uaN: -42, faN: -40, uaF: -16, faF: -40 }) },
    ],
  };
  function chop(o) {
    return Object.assign({ ikN: 1, ftN: 70, ftF: -70, sftN: 0.6, sftF: 0.6 }, o);
  }

  EX.farmer = {
    name: 'Прогулка фермера',
    short: 'Хват, предплечья, кор',
    equip: 'Две тяжёлые гантели',
    type: 'time', scheme: [3, 30, 60], kg: [14, 8], pair: true,
    levels: { easy: [2, 30, 75], hard: [4, 40, 45] },
    anchor: { joint: 'hip', at: [200, 204] }, shadowX: 200,
    tool: { dbN: true, dbF: true },
    cues: [
      'Возьмите тяжёлые гантели в обе руки.',
      'Плечи опущены и отведены назад, спина прямая.',
      'Идите короткими уверенными шагами.',
      'Корпус не раскачивается, гантели не касаются ног.',
      'Дышите ровно, хват крепкий.',
    ],
    mistakes: ['Сутулость', 'Наклон в сторону', 'Слишком широкий шаг'],
    frames: [
      { d: 0.45, p: walk({ thN: 22, shN: 2, thF: -18, shF: -14 }) },
      { d: 0.45, p: walk({ thN: 0, shN: 0, thF: 14, shF: -40 }) },
      { d: 0.45, p: walk({ thN: -18, shN: -14, thF: 22, shF: 2 }) },
      { d: 0.45, p: walk({ thN: 14, shN: -40, thF: 0, shF: 0 }) },
    ],
  };
  function walk(o) {
    return Object.assign({ uaN: 0, faN: 0, uaF: 0, faF: 0, ftN: 90, ftF: 90 }, o);
  }

  EX.yraise = {
    name: 'Y-подъёмы лёжа на наклонной',
    short: 'Нижняя трапеция, лопатки, плечо',
    equip: 'Лёгкие гантели, наклонная скамья',
    type: 'reps', scheme: [2, 10, 45], kg: [2, 1], pair: true,
    anchor: { joint: 'hip', at: [168, 228] }, shadowX: 200,
    props: [
      { type: 'line', x1: 178, y1: 244, x2: 230, y2: 192, w: 12 },
      { type: 'box', x: 150, y: 248, w: 70 },
    ],
    tool: { dbN: true, dbF: true },
    cues: [
      'Лягте грудью на наклонную скамью, стопы на полу.',
      'Руки свисают вниз, большие пальцы смотрят вверх.',
      'Поднимите прямые руки вперёд-вверх буквой Y.',
      'Вверху сведите и опустите лопатки.',
      'Медленно опустите руки.',
    ],
    mistakes: ['Подъём плеч к ушам', 'Рывок корпусом', 'Слишком тяжёлые гантели'],
    frames: [
      { d: 0.3, hold: true, p: yr({ uaN: 0, faN: 0, uaF: 2, faF: 2 }) },
      { d: 1.2, p: yr({ uaN: 0, faN: 0, uaF: 2, faF: 2 }) },
      { d: 0.6, hold: true, p: yr({ uaN: 140, faN: 140, uaF: 136, faF: 136 }) },
      { d: 1.6, p: yr({ uaN: 140, faN: 140, uaF: 136, faF: 136 }) },
    ],
  };
  function yr(o) {
    return Object.assign({ torso: 133, head: 130, thN: -22, shN: -16, thF: -26, shF: -18 }, o);
  }


  /* ===================== Быстрые занятия ===================== */
  EX.shadow = {
    name: 'Теневые удары с ракеткой',
    short: 'Разминка удара, плечо, корпус',
    equip: 'Ракетка',
    type: 'reps', scheme: [1, 10, 0], kg: null,
    anchor: { joint: 'ankleN', at: [210, 286] }, shadowX: 200,
    tool: { paddle: true },
    cues: [
      'Стойка готовности: ноги шире плеч, колени согнуты, ракетка перед собой.',
      'Плавный замах назад за счёт поворота корпуса.',
      'Удар вперёд снизу вверх, вес переносится на переднюю ногу.',
      'Проводка: ракетка заканчивает движение у противоположного плеча.',
      'Темп спокойный, 50–70% от игрового. Чередуйте форхенд и бэкхенд.',
    ],
    mistakes: ['Удар одной рукой без корпуса', 'Резкие движения без разогрева', 'Прямые колени'],
    frames: [
      { d: 0.3, hold: true, p: sh({ torso: 172, uaN: 30, faN: 100, hdN: 120 }) },
      { d: 0.8, p: sh({ torso: 172, uaN: 30, faN: 100, hdN: 120 }) },
      { d: 0.25, hold: true, p: sh({ torso: 184, uaN: -70, faN: -40, hdN: -20, thN: 4, shN: -14, thF: 22, shF: -2 }) },
      { d: 0.45, p: sh({ torso: 184, uaN: -70, faN: -40, hdN: -20, thN: 4, shN: -14, thF: 22, shF: -2 }) },
      { d: 0.35, hold: true, p: sh({ torso: 168, uaN: 100, faN: 128, hdN: 145, thN: 22, shN: -2, thF: 4, shF: -16 }) },
      { d: 0.8, p: sh({ torso: 168, uaN: 100, faN: 128, hdN: 145, thN: 22, shN: -2, thF: 4, shF: -16 }) },
    ],
  };
  function sh(o) {
    return Object.assign({ thN: 14, shN: -12, thF: 14, shF: -12, uaF: 20, faF: 60 }, o);
  }


  /* ===================== Заминка: растяжка ===================== */
  const hold2 = (a, b) => [{ d: 2.2, p: a }, { d: 2.2, p: b }];

  EX.stretchwe = {
    name: 'Растяжка разгибателей предплечья',
    short: 'Предплечье, локоть теннисиста',
    equip: 'Без инвентаря',
    type: 'time', scheme: [1, 25, 0], kg: null, perSide: true,
    anchor: { joint: 'ankleN', at: [190, 286] }, shadowX: 200,
    grip: { off: [-1, -7], pref: [0, 1] }, farArmFront: true,
    cues: [
      'Вытяните руку вперёд на уровне плеча, локоть прямой, ладонь вниз.',
      'Согните кисть вниз, пальцы смотрят в пол.',
      'Другой рукой мягко прижмите кисть к себе.',
      'Почувствуйте натяжение по верху предплечья. Держите, дышите спокойно.',
    ],
    mistakes: ['Согнутый локоть', 'Рывки вместо плавного натяжения', 'Боль вместо натяжения'],
    frames: hold2({ uaN: 88, faN: 90, hdN: 20, shdN: 1.15 }, { uaN: 88, faN: 90, hdN: 8, shdN: 1.15 }),
  };

  EX.crossbody = {
    name: 'Растяжка задней поверхности плеча',
    short: 'Плечо, задняя дельта',
    equip: 'Без инвентаря',
    type: 'time', scheme: [1, 25, 0], kg: null, perSide: true, front: true,
    anchor: { joint: 'hip', at: [200, 200] }, shadowX: 200,
    cues: [
      'Встаньте прямо, плечи опущены.',
      'Заведите прямую руку поперёк груди.',
      'Другой рукой прижмите её выше локтя к груди.',
      'Плечо не поднимается к уху. Держите, дышите спокойно.',
    ],
    mistakes: ['Плечо поднимается к уху', 'Поворот корпуса вслед за рукой', 'Давление на сам локоть'],
    /* Рука поперёк груди уходит немного вперёд, поэтому видна укороченной;
     * вторая рука снизу прижимает её выше локтя. */
    ikArm: { F: { at: [195, 157], pref: [-1, 0.5] } }, farArmFront: true,
    frames: hold2(cross(0), cross(1)),
  };
  function cross(k) {
    const a = -98 - k * 4;
    return front_stand({ uaN: a, suaN: 0.74, faN: a, sfaN: 0.8, hdN: a, ikaF: 1, hdF: 100 });
  }

  EX.hipflexor = {
    name: 'Растяжка сгибателей бедра',
    short: 'Передняя поверхность бедра, таз',
    equip: 'Коврик',
    type: 'time', scheme: [1, 25, 0], kg: null, perSide: true,
    anchor: { joint: 'ankleN', at: [236, 284] }, shadowX: 200,
    props: [{ type: 'mat', x: 100, w: 180 }],
    cues: [
      'Встаньте на одно колено на коврик, вторая стопа впереди, колени под прямым углом.',
      'Корпус прямой, руки на переднем колене или на поясе.',
      'Подкрутите таз и сожмите ягодицу задней ноги.',
      'Мягко подайте таз вперёд, пока не почувствуете натяжение спереди бедра.',
    ],
    mistakes: ['Прогиб в пояснице', 'Колено передней ноги далеко за носком', 'Наклон корпуса вперёд'],
    frames: hold2(hip(0), hip(1)),
  };
  function hip(k) {
    return { torso: 180 + k * 3, head: 180, thN: 88 - k * 6, shN: -k * 6, ftN: 90,
      thF: -22 - k * 6, shF: -90, ftF: -175, uaN: 22, faN: 70, uaF: 18, faF: 66 };
  }

  EX.hamstring = {
    name: 'Растяжка задней поверхности бедра',
    short: 'Задняя поверхность бедра',
    equip: 'Без инвентаря',
    type: 'time', scheme: [1, 25, 0], kg: null, perSide: true,
    anchor: { joint: 'ankleF', at: [180, 286] }, shadowX: 205,
    cues: [
      'Выставьте одну ногу на полшага вперёд на пятку, носок на себя.',
      'Заднюю ногу слегка согните, руки на бёдрах.',
      'Наклонитесь вперёд с прямой спиной, отводя таз назад.',
      'Натяжение по задней поверхности передней ноги. Держите, дышите спокойно.',
    ],
    mistakes: ['Круглая спина', 'Согнутое переднее колено', 'Пружинящие движения'],
    frames: hold2(ham(0), ham(1)),
  };
  function ham(k) {
    return { torso: 132 - k * 10, head: 140 - k * 8, thF: -4, shF: -16, thN: 34, shN: 34, ftN: 160,
      uaN: 60 - k * 6, faN: 40, uaF: 56 - k * 6, faF: 36 };
  }

  EX.calfstretch = {
    name: 'Растяжка икр у стены',
    short: 'Икры, ахилл',
    equip: 'Стена или опора',
    type: 'time', scheme: [1, 25, 0], kg: null, perSide: true,
    anchor: { joint: 'ankleF', at: [140, 286] }, shadowX: 200,
    props: [{ type: 'line', x1: 285, y1: 60, x2: 285, y2: 290, w: 12 }],
    ikArm: { N: { at: [277, 160], pref: [0, 1] }, F: { at: [276, 163], pref: [0, 1] } },
    cues: [
      'Встаньте лицом к стене, ладони на стене на уровне плеч.',
      'Одну ногу отставьте назад, колено прямое, пятка прижата к полу.',
      'Переднюю ногу согните и подайте таз к стене.',
      'Почувствуйте натяжение в икре задней ноги. Держите, дышите спокойно.',
    ],
    mistakes: ['Пятка отрывается от пола', 'Сгибание заднего колена', 'Стопа развёрнута наружу'],
    frames: hold2(cstr(0), cstr(1)),
  };
  function cstr(k) {
    return { torso: 158 - k * 3, head: 165, thF: -32 - k * 2, shF: -32 - k * 2, ftF: 92,
      thN: 44 + k * 4, shN: -6, ftN: 90, ikaN: 1, ikaF: 1, hdN: 160, hdF: 160 };
  }

  /* ===================== Контрольный тест ===================== */
  EX.plank = {
    name: 'Планка на предплечьях',
    short: 'Кор, выносливость',
    equip: 'Коврик',
    type: 'time', scheme: [1, 60, 0], kg: null,
    anchor: { joint: 'elbowN', at: [236, 283] }, shadowX: 175,
    props: [{ type: 'mat', x: 70, w: 200 }],
    cues: [
      'Локти точно под плечами, предплечья на полу.',
      'Тело — прямая линия от головы до пяток.',
      'Напрягите пресс и ягодицы, дышите ровно.',
      'Остановитесь, когда таз начнёт провисать или подниматься.',
    ],
    mistakes: ['Таз провисает', 'Таз задран вверх', 'Голова опущена'],
    frames: hold2(plk(0), plk(1)),
  };
  function plk(k) {
    return { torso: 95 + k, head: 100, thN: -83 + k, shN: -83 + k, ftN: 10, thF: -83 + k, shF: -83 + k, ftF: 10,
      uaN: 0, faN: 90, hdN: 90, uaF: 0, faF: 90, hdF: 90 };
  }

  EX.pushup = {
    name: 'Отжимания',
    short: 'Грудь, трицепс, кор',
    equip: 'Без инвентаря',
    type: 'reps', scheme: [1, 10, 0], kg: null,
    anchor: { joint: 'toeF', at: [90, 286] }, shadowX: 170,
    ikArm: { N: { at: [222, 280], pref: [-1, 0] }, F: { at: [218, 281], pref: [-1, 0] } },
    cues: [
      'Ладони чуть шире плеч, тело — прямая линия.',
      'Опуститесь, пока грудь почти не коснётся пола.',
      'Локти уходят назад под углом примерно 45 градусов к корпусу.',
      'Выжмите себя вверх, не прогибаясь в пояснице.',
      'Если тяжело, делайте с колен, но каждый тест одинаково.',
    ],
    mistakes: ['Провисший таз', 'Неполная амплитуда', 'Локти разведены в стороны'],
    frames: [
      { d: 0.3, hold: true, p: pu(0) },
      { d: 1.0, p: pu(0) },
      { d: 0.2, hold: true, p: pu(1) },
      { d: 0.9, p: pu(1) },
    ],
  };
  function pu(k) {
    return { torso: 110 - k * 14, head: 115 - k * 13, thN: -70 + k * 14, shN: -70 + k * 14, thF: -70 + k * 14, shF: -70 + k * 14,
      ftN: 25 - k * 14, ftF: 25 - k * 14, ikaN: 1, ikaF: 1, hdN: 90, hdF: 90 };
  }

  EX.airsquat = {
    name: 'Приседания без веса',
    short: 'Ноги, выносливость',
    equip: 'Без инвентаря',
    type: 'reps', scheme: [1, 20, 0], kg: null,
    anchor: { joint: 'ankleN', at: [200, 286] }, shadowX: 200,
    cues: [
      'Стопы на ширине плеч, носки слегка развёрнуты.',
      'Садитесь вниз и назад, руки вытягиваются вперёд для баланса.',
      'Бёдра до параллели с полом, пятки на полу.',
      'Полностью выпрямитесь вверху и сразу следующий повтор.',
    ],
    mistakes: ['Неполная амплитуда', 'Пятки отрываются', 'Колени заваливаются внутрь'],
    frames: [
      { d: 0.2, hold: true, p: { uaN: 4, faN: 2, uaF: -2, faF: -2 } },
      { d: 0.9, p: { uaN: 4, faN: 2, uaF: -2, faF: -2 } },
      { d: 0.1, hold: true, p: { torso: 150, head: 168, thN: 80, shN: -30, thF: 78, shF: -30, uaN: 92, faN: 92, uaF: 88, faF: 88 } },
      { d: 0.8, p: { torso: 150, head: 168, thN: 80, shN: -30, thF: 78, shF: -30, uaN: 92, faN: 92, uaF: 88, faF: 88 } },
    ],
  };

  /* Мышцы: [основные, помогающие]. Подсвечиваются на фигурке и на схеме, как на табличках тренажёров.
   * Ключи и подписи — в js/figure.js (MUSCLES). */
  const WORK = {
    march: [['hipflex'], ['quads', 'calves']],
    goblet: [['quads', 'glutes'], ['adductors', 'abs', 'lowback']],
    rdl: [['hams', 'glutes'], ['lowback', 'forearm', 'traps']],
    pulldown: [['lats'], ['biceps', 'traps', 'forearm']],
    dbrow: [['lats', 'traps'], ['biceps', 'delts', 'forearm']],
    bridge: [['glutes'], ['hams', 'abs']],
    pallof: [['abs', 'obliques'], ['delts', 'glutes']],
    wristecc: [['forearm'], []],
    wristiso: [['forearm'], []],
    armcircles: [['delts'], ['cuff', 'traps']],
    splitsquat: [['quads', 'glutes'], ['hams', 'adductors', 'calves']],
    calfraise: [['calves'], []],
    inclinepress: [['chest', 'delts'], ['triceps']],
    facepull: [['cuff', 'traps'], ['delts', 'biceps']],
    sideplank: [['obliques'], ['abs', 'glutes', 'delts']],
    revcrunch: [['abs'], ['hipflex', 'obliques']],
    extrot: [['cuff'], ['delts']],
    stepup: [['quads', 'glutes'], ['hams', 'calves']],
    latlunge: [['adductors', 'glutes', 'quads'], ['hams']],
    seatedrow: [['lats', 'traps'], ['biceps', 'delts', 'forearm']],
    woodchop: [['obliques', 'abs'], ['delts', 'lats', 'glutes']],
    farmer: [['forearm', 'traps'], ['abs', 'obliques', 'calves']],
    yraise: [['traps', 'cuff'], ['delts']],
    shadow: [['delts', 'obliques'], ['forearm', 'chest', 'quads']],
    stretchwe: [['forearm'], []],
    crossbody: [['delts', 'cuff'], ['traps']],
    hipflexor: [['hipflex', 'quads'], ['glutes']],
    hamstring: [['hams'], ['calves', 'lowback']],
    calfstretch: [['calves'], []],
    plank: [['abs'], ['obliques', 'delts', 'glutes']],
    pushup: [['chest', 'triceps'], ['delts', 'abs']],
    airsquat: [['quads', 'glutes'], ['hams', 'abs']],
  };
  Object.keys(WORK).forEach((id) => { EX[id].muscles = WORK[id][0]; EX[id].help = WORK[id][1]; });
  ['stretchwe', 'crossbody', 'hipflexor', 'hamstring', 'calfstretch'].forEach((id) => { EX[id].stretch = true; });
  /* Работает одна рука или нога: N — ближняя к зрителю, F — дальняя. */
  const ONE = { dbrow: 'N', wristecc: 'N', wristiso: 'N', extrot: 'N', stretchwe: 'N', crossbody: 'N', shadow: 'N',
    calfraise: 'N', splitsquat: 'N', stepup: 'N', hamstring: 'N', hipflexor: 'F', calfstretch: 'F' };
  Object.keys(ONE).forEach((id) => { EX[id].side = ONE[id]; });

  const PROGRAM = {
    A: { title: 'Ноги и тяга', list: ['march', 'goblet', 'rdl', 'pulldown', 'dbrow', 'bridge', 'pallof', 'wristecc', 'wristiso'] },
    B: { title: 'Одна нога и жим', list: ['armcircles', 'splitsquat', 'calfraise', 'inclinepress', 'facepull', 'sideplank', 'revcrunch', 'extrot', 'wristecc'] },
    C: { title: 'Атлетизм и ротация', list: ['march', 'stepup', 'latlunge', 'seatedrow', 'woodchop', 'farmer', 'yraise', 'wristiso'] },
    M: {
      title: 'Руки и мобильность', extra: true, minutes: 10,
      hint: 'В игровые дни, до или после игры',
      list: ['wristecc', 'wristiso', 'extrot', 'calfraise', 'latlunge', 'sideplank'],
      doses: { wristecc: [2, 12, 20], wristiso: [2, 30, 20], extrot: [2, 12, 20], calfraise: [2, 12, 20], latlunge: [1, 8, 0], sideplank: [1, 30, 0] },
    },
    Z: {
      title: 'Заминка', extra: true, cool: true, minutes: 6,
      hint: 'В конце тренировки или после игры',
      list: ['stretchwe', 'crossbody', 'hipflexor', 'hamstring', 'calfstretch'],
      doses: { stretchwe: [1, 25, 0], crossbody: [1, 25, 0], hipflexor: [1, 25, 0], hamstring: [1, 25, 0], calfstretch: [1, 25, 0] },
    },
    W: {
      title: 'Разминка перед игрой', extra: true, minutes: 6,
      hint: 'За 10 минут до выхода на корт',
      list: ['march', 'armcircles', 'latlunge', 'calfraise', 'shadow'],
      doses: { march: [1, 60, 0], armcircles: [1, 45, 0], latlunge: [1, 6, 0], calfraise: [1, 10, 0], shadow: [1, 10, 0] },
    },
  };
  const ORDER = ['A', 'B', 'C'];

  /* Уровни: лёгкий — минус подход и больше отдыха, сложный — плюс подход и меньше отдыха. */
  function schemeFor(ex, level) {
    if (ex.levels && ex.levels[level]) return ex.levels[level].slice();
    const [s, r, rest] = ex.scheme;
    if (ex.type === 'time' && s === 1) {
      const k = level === 'easy' ? 0.7 : level === 'hard' ? 1.3 : 1;
      return [1, Math.round((r * k) / 15) * 15, 0];
    }
    if (level === 'easy') return [Math.max(2, s - 1), r, rest + 15];
    if (level === 'hard') return [s + 1, r, Math.max(30, rest - 15)];
    return [s, r, rest];
  }

  /* Рекомендованный уровень по неделе программы (8-недельный цикл). */
  function weekLevel(week) {
    const w = ((week - 1) % 8) + 1;
    if (w <= 2) return 'easy';
    if (w === 7) return 'hard';
    if (w === 8) return 'easy';
    return 'normal';
  }

  Object.keys(EX).forEach((k) => { EX[k].id = k; });
  window.PG = window.PG || {};
  /* Схема упражнения в конкретной программе (быстрые занятия задают свою дозировку). */
  function planScheme(key, ex, level) {
    const d = PROGRAM[key] && PROGRAM[key].doses && PROGRAM[key].doses[ex.id];
    return d ? d.slice() : schemeFor(ex, level);
  }
  Object.assign(window.PG, { EX, PROGRAM, ORDER, schemeFor, planScheme, weekLevel });
})();
