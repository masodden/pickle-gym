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
    focus: [],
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
    tool: { goblet: true }, focus: ['legs'],
    cues: [
      'Держите гантель вертикально у груди, локти вниз.',
      'Стопы чуть шире плеч, носки слегка развёрнуты.',
      'Садитесь вниз и назад, будто на стул, спина прямая.',
      'Опуститесь, пока бёдра не станут параллельны полу.',
      'Встаньте, отталкиваясь всей стопой.',
    ],
    mistakes: ['Пятки отрываются от пола', 'Колени заваливаются внутрь', 'Круглая спина'],
    frames: [
      { d: 0.4, hold: true, p: { uaN: 26, faN: 140, uaF: 22, faF: 138 } },
      { d: 1.6, p: { uaN: 26, faN: 140, uaF: 22, faF: 138 } },
      { d: 0.3, hold: true, p: { torso: 150, head: 165, thN: 80, shN: -30, thF: 78, shF: -30, uaN: 16, faN: 132, uaF: 12, faF: 130 } },
      { d: 1.2, p: { torso: 150, head: 165, thN: 80, shN: -30, thF: 78, shF: -30, uaN: 16, faN: 132, uaF: 12, faF: 130 } },
    ],
  };

  EX.rdl = {
    name: 'Румынская тяга',
    short: 'Задняя поверхность бедра, спина',
    equip: 'Две гантели',
    type: 'reps', scheme: [3, 10, 90], kg: [8, 5], pair: true,
    anchor: { joint: 'ankleN', at: [190, 286] }, shadowX: 195,
    tool: { dbN: true, dbF: true }, focus: ['legs', 'torso'],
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
    tool: { cable: { from: [190, 98], hand: 'mid' }, bar: true }, focus: ['arms'],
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
    tool: { dbN: true }, focus: ['arms'],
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
    focus: ['legs', 'torso'],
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
    anchor: { joint: 'ankleN', at: [215, 286] }, shadowX: 215,
    props: [{ type: 'post', x: 92, y: 60, px: 112, py: 160 }],
    tool: { cable: { from: [112, 160], hand: 'mid' } }, focus: ['torso'],
    cues: [
      'Встаньте боком к блоку, рукоять у груди двумя руками.',
      'Ноги на ширине плеч, колени слегка согнуты.',
      'Выжмите руки вперёд, не давая корпусу повернуться к блоку.',
      'Задержитесь на 2 секунды с прямыми руками.',
      'Медленно верните рукоять к груди.',
    ],
    mistakes: ['Корпус поворачивается к блоку', 'Задержка дыхания', 'Слишком большой вес'],
    frames: [
      { d: 0.3, hold: true, p: pallof({ uaN: 10, faN: 130, hdN: 140, uaF: 8, faF: 128, hdF: 138 }) },
      { d: 1.0, p: pallof({ uaN: 10, faN: 130, hdN: 140, uaF: 8, faF: 128, hdF: 138 }) },
      { d: 2.0, hold: true, p: pallof({ uaN: 80, faN: 88, hdN: 92, uaF: 78, faF: 86, hdF: 90 }) },
      { d: 1.0, p: pallof({ uaN: 80, faN: 88, hdN: 92, uaF: 78, faF: 86, hdF: 90 }) },
    ],
  };
  function pallof(o) {
    return Object.assign({ thN: 12, shN: -12, thF: 12, shF: -12 }, o);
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
    tool: { dbN: true }, focus: ['arms'],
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
    tool: { dbN: true }, focus: ['arms'],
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

  const PROGRAM = {
    A: { title: 'Ноги и тяга', list: ['march', 'goblet', 'rdl', 'pulldown', 'dbrow', 'bridge', 'pallof', 'wristecc', 'wristiso'] },
    B: { title: 'Одна нога и жим', list: [], soon: true },
    C: { title: 'Атлетизм и ротация', list: [], soon: true },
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
  Object.assign(window.PG, { EX, PROGRAM, ORDER, schemeFor, weekLevel });
})();
