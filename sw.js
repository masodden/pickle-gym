/* Pickle Gym service worker.
 * Сначала сеть (свежая версия), при отсутствии интернета — кэш.
 * При каждом выпуске меняйте VERSION, тогда в приложении появится кнопка «Обновить». */
const VERSION = 'pg-v0.14.0';
const ASSETS = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css',
  'js/figure.js', 'js/exercises.js', 'js/shape.js', 'js/voice.js', 'js/app.js', 'audio/manifest.json',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' — мимо HTTP-кэша браузера, чтобы не сохранить старые файлы под новой версией
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== 'pg-meta' && k !== 'pg-audio').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Записи голоса не меняются (имя файла = хэш текста): сначала кэш, потом сеть.
  if (/\/audio\/[^/]+\.mp3$/.test(new URL(req.url).pathname)) {
    e.respondWith(caches.open('pg-audio').then((c) => c.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) c.put(req, res.clone());
      return res;
    }))));
    return;
  }
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')))
  );
});

/* Мягкое напоминание: Chrome на Android сам решает, когда запускать периодическую синхронизацию. */
self.addEventListener('periodicsync', (e) => {
  if (e.tag !== 'pg-nudge') return;
  e.waitUntil((async () => {
    const c = await caches.open('pg-meta');
    const res = await c.match('meta');
    if (!res) return;
    const m = await res.json();
    if (!m.nudge || !m.last) return;
    const days = Math.floor((Date.now() - new Date(m.last).getTime()) / 86400000);
    const sent = await c.match('sent');
    const lastSent = sent ? +(await sent.text()) : 0;
    if (days < 3 || Date.now() - lastSent < 20 * 3600000) return;
    await self.registration.showNotification('Пора на тренировку', {
      body: (m.name ? m.name + ', п' : 'П') + 'рошло ' + days + ' дн. без силовой. 40 минут — и неделя засчитана.',
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'pg-nudge',
    });
    await c.put('sent', new Response(String(Date.now())));
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => {
    const w = list.find((x) => x.url.startsWith(self.registration.scope));
    return w ? w.focus() : self.clients.openWindow(self.registration.scope);
  }));
});
