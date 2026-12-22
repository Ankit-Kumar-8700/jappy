const BASE = new URL(self.registration.scope);
const SUBPATH = BASE.pathname === '/' ? '' : ':' + encodeURIComponent(BASE.pathname);
const SHELL_PREFIX = SUBPATH ? 'jappy-shell' + SUBPATH + ':' : 'jappy-shell-';
const CACHE = SHELL_PREFIX + 'v8';
const AUDIO_CACHE = 'jappy-phrase-audio-v1' + SUBPATH;
const READING_CACHE = 'jappy-reading-kuromoji-0.1.2' + SUBPATH;
const SHELL = ['', 'index.html', 'style.css?v=8', 'app.mjs?v=8', 'data.mjs', 'phrase-library.mjs', 'phrase-search.mjs', 'language.mjs?v=8', 'audio.mjs?v=8', 'audio-index.mjs', 'quiz.mjs?v=8', 'quiz-engine.mjs', 'local-microphone.mjs?v=8', 'local-asr-worker.mjs', 'app.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then(async (cache) => {
    await cache.addAll(SHELL.map((path) => new Request(new URL(path, BASE), {cache:'reload'})));
    await self.skipWaiting();
  }));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(async (keys) => {
    await Promise.all(keys.filter((key) => key.startsWith(SHELL_PREFIX) && key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  }));
});

async function audioResponse(request) {
  const cache = await caches.open(AUDIO_CACHE);
  let full = await cache.match(request.url);
  if (!full) {
    full = await fetch(request.url);
    if (!full.ok || !(full.headers.get('Content-Type') || '').startsWith('audio/')) return full;
    try { await cache.put(request.url, full.clone()); } catch { /* Playback still works if storage is full. */ }
  }
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('Range') || '');
  if (!range || (!range[1] && !range[2])) return full;

  const body = await full.arrayBuffer();
  const length = body.byteLength;
  const start = range[1] ? Number(range[1]) : Math.max(0, length - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), length - 1) : length - 1;
  if (start > end || start >= length) {
    return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + length}});
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': 'bytes ' + start + '-' + end + '/' + length,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

async function readingResponse(event) {
  const cache = await caches.open(READING_CACHE);
  const cached = await cache.match(event.request);
  if (cached) return cached;
  const response = await fetch(event.request);
  if (response.ok) event.waitUntil(cache.put(event.request, response.clone()).catch(() => {}));
  return response;
}

self.addEventListener('fetch', (event) => {
  const {request} = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const path = url.pathname.slice(BASE.pathname.length);
  if (/^audio\/[a-f0-9]{20}\.mp3$/.test(path)) {
    event.respondWith(audioResponse(request));
  } else if (path.startsWith('vendor/kuromoji-0.1.2/')) {
    event.respondWith(readingResponse(event));
  } else if (request.mode === 'navigate' && (!path || path === 'index.html')) {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(BASE.href)));
  } else if (SHELL.includes(path + url.search)) {
    event.respondWith(caches.open(CACHE).then(async (cache) => (await cache.match(request)) || fetch(request)));
  }
});
