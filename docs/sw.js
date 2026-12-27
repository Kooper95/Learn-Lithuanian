// Service worker: the app itself works offline (network first, so updates arrive). Lessons saved for
// offline are kept by the page in their own cache (learn-lithuanian-audio-v1) and played from there.
const SHELL = 'learn-lithuanian-shell-v4';
const FILES = ['./', 'index.html', 'style.css?v=4', 'app.js?v=4', 'lessons.js?v=4', 'extras-data.js?v=4', 'extras-audio.js?v=4', 'extras.js?v=4', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('learn-lithuanian-shell') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // audio and sync go straight to the network
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(SHELL).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
