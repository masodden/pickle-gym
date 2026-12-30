#!/usr/bin/env node
/* Генерация нейроголоса для Pickle Gym (ElevenLabs).
 *
 *   ELEVENLABS_API_KEY=... node scripts/voice/build.js [--dry] [--prune] [--force "текст фразы"]
 *
 * Берёт все фразы из js/voice.js (PG.voice.allPhrases), озвучивает только новые
 * и пишет audio/<hash>.mp3 + audio/manifest.json. Изменили текст подсказки — просто
 * запустите снова: новая фраза получит новый файл, --prune удалит ненужные.
 */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '../..');
const OUT = path.join(ROOT, 'audio');
const VOICE_ID = process.env.VOICE_ID || 'oKxkBkm5a8Bmrd1Whf2c'; // Prince Nur
const MODEL = process.env.MODEL || 'eleven_multilingual_v2';
const args = process.argv.slice(2);
const DRY = args.includes('--dry'), PRUNE = args.includes('--prune');
const FORCE = new Set(args.filter((a, i) => args[i - 1] === '--force'));

// Загружаем код приложения как в браузере.
global.window = global;
globalThis.__realFetch = globalThis.fetch;
global.fetch = () => Promise.reject(new Error('no fetch in build'));
require(path.join(ROOT, 'js/exercises.js'));
require(path.join(ROOT, 'js/shape.js'));
require(path.join(ROOT, 'js/voice.js'));
const V = window.PG.voice;

/* Текст для синтеза: как speakable() в app.js плюс числа словами там, где модель путается. */
const COUNT = ['', 'Раз', 'Два', 'Три', 'Четыре', 'Пять', 'Шесть', 'Семь', 'Восемь', 'Девять', 'Десять', 'Одиннадцать', 'Двенадцать', 'Тринадцать', 'Четырнадцать', 'Пятнадцать', 'Шестнадцать', 'Семнадцать', 'Восемнадцать', 'Девятнадцать', 'Двадцать',
  'Двадцать один', 'Двадцать два', 'Двадцать три', 'Двадцать четыре', 'Двадцать пять', 'Двадцать шесть', 'Двадцать семь', 'Двадцать восемь', 'Двадцать девять', 'Тридцать'];
function ttsText(t) {
  if (/^\d+$/.test(t)) return (COUNT[+t] || t) + '.';
  return t
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, '$1 до $2').replace(/°/g, ' градусов').replace(/[«»]/g, '')
    .replace(/%/g, ' процентов')
    .replace(/\b0,5 килограмм/g, 'полкилограмма')
    .replace(/(\d+),5 килограмм/g, '$1 с половиной килограмма')
    .replace(/(\d+),25 килограмм/g, '$1 с четвертью килограмма')
    .replace(/(\d+),(\d) килограмм/g, '$1 и $2 десятых килограмма')
    .replace(/(^|\s)([234]) килограмм(?=[\s.])/g, '$1$2 килограмма');
}

const file = (key) => crypto.createHash('sha1').update(key).digest('hex').slice(0, 12) + '.mp3';
const dur = (f) => +(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString()).toFixed(2);

async function tts(text, out) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch_(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY || 'set-me', 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: MODEL, language_code: 'ru', voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0, use_speaker_boost: true } }),
    });
    if (res.ok) { fs.writeFileSync(out, Buffer.from(await res.arrayBuffer())); return; }
    const body = await res.text();
    if ((res.status === 429 || res.status >= 500) && attempt < 5) { await new Promise((r) => setTimeout(r, 2000 * attempt)); continue; }
    throw new Error(`${res.status} ${body.slice(0, 300)}`);
  }
}
const fetch_ = globalThis.__realFetch;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const mPath = path.join(OUT, 'manifest.json');
  const old = fs.existsSync(mPath) ? JSON.parse(fs.readFileSync(mPath, 'utf8')).clips : {};
  const phrases = V.allPhrases();
  const todo = phrases.filter((k) => FORCE.has(k) || !old[k] || !fs.existsSync(path.join(OUT, old[k][0])));
  const chars = todo.reduce((a, k) => a + ttsText(k).length, 0);
  console.log(`фраз: ${phrases.length}, новых: ${todo.length}, символов к озвучке: ${chars}`);
  if (DRY) { todo.forEach((k) => console.log(' ·', ttsText(k))); return; }

  const clips = {};
  phrases.forEach((k) => { if (old[k]) clips[k] = old[k]; });
  let i = 0, done = 0;
  const worker = async () => {
    while (i < todo.length) {
      const k = todo[i++], f = file(k), out = path.join(OUT, f);
      await tts(ttsText(k), out);
      clips[k] = [f, dur(out)];
      if (++done % 10 === 0) console.log(`  ${done}/${todo.length}`);
    }
  };
  try { await Promise.all([worker(), worker(), worker()]); }
  finally {
    const sorted = Object.fromEntries(Object.keys(clips).sort().map((k) => [k, clips[k]]));
    fs.writeFileSync(mPath, JSON.stringify({ voice: 'Prince Nur (ElevenLabs)', model: MODEL, clips: sorted }, null, 0).replace(/\],"/g, '],\n"'));
  }
  if (PRUNE) {
    const used = new Set(Object.values(clips).map((v) => v[0]));
    fs.readdirSync(OUT).filter((f) => f.endsWith('.mp3') && !used.has(f)).forEach((f) => { fs.unlinkSync(path.join(OUT, f)); console.log('удалён', f); });
  }
  console.log('готово');
})().catch((e) => { console.error(e.message); process.exit(1); });
