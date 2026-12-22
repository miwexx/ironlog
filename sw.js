const C = 'ironlog-v3';
const CORE = ['./', './index.html', './style.css', './app.js', './body.js', './manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(C).then(c => c.addAll(CORE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isSame = url.origin === location.origin;

  if (isSame) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.status === 200) {
          const cp = res.clone();
          caches.open(C).then(c => c.put(e.request, cp)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
  } else {
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        if (res && res.status === 200 && (url.hostname.includes('githubusercontent') || url.hostname.includes('yuhonas'))) {
          const cp = res.clone();
          caches.open(C).then(c => c.put(e.request, cp)).catch(() => {});
        }
        return res;
      }).catch(() => new Response('', { status: 408 })))
    );
  }
});
