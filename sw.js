// Block Wall service worker: offline support.
// Network-first, so updates you push to GitHub show up right away;
// if the network fails OR takes longer than 3 seconds, the last saved copy is used
// (the network keeps loading in the background and refreshes the saved copy).
// Bump CACHE only if you ever want to wipe everyone's saved copy.
// >>> EVERY TIME you update the website, change this number (1.0.1, 1.0.2 ...).
// That makes everyone's app show the "Update now" bar.
const VERSION = '1.7.0';
const CACHE = 'blockwall-v1';
const SHELL = ['./', './index.html', './config.js', './games.js', './picker.js', './site.js', './extras.js', './manifest.json',
  './assets/logo.png', './assets/pens.png', './assets/icon-192.png', './assets/icon-512.png', './assets/icon-512-maskable.png',
  './assets/game-icon.png', './assets/game-icon-512.png', './assets/game-bb.png', './assets/game-cw.png', './assets/game-ds.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // live database / login calls handle their own offline mode
  if (/firestore\.googleapis\.com|identitytoolkit|securetoken|firebaseinstallations|google-analytics|googletagmanager/.test(url.host)) return;
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

  const NET_WAIT = 3000; // ms to wait for the network before showing the saved copy
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const net = fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
      event.waitUntil(net.catch(() => {}));   // let the refresh finish even if we answered from the saved copy
      if (!cached) {
        return net.catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
      }
      return Promise.race([net, new Promise((resolve) => setTimeout(() => resolve(cached), NET_WAIT))])
        .catch(() => cached);
    })
  );
});

// ---- Phone notifications (sent from Firebase Console > Messaging) ----
self.addEventListener('push', (event) => {
  let p = {};
  try { p = event.data ? event.data.json() : {}; }
  catch (e) { p = { notification: { body: event.data ? event.data.text() : '' } }; }
  const n = p.notification || {}, d = p.data || {};
  const title = n.title || d.title || 'BSID 1-2 Wall';
  const url = d.url || (p.fcmOptions && p.fcmOptions.link) || n.click_action || './';
  event.waitUntil(self.registration.showNotification(title, {
    body: n.body || d.body || '',
    icon: './assets/icon-192.png',
    badge: './assets/icon-192.png',
    data: { url }
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) { if ('focus' in c) { c.navigate && c.navigate(target); return c.focus(); } }
      return clients.openWindow(target);
    })
  );
});
