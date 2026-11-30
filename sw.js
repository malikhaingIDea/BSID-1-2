// Block Wall service worker: network-first updates, versioned app cache.
const CACHE_VERSION = '1.0.17';
const CACHE = 'blockwall-v1.0.17';
const SHELL = ['./','./index.html','./config.js','./ui-fixes.js','./manifest.json','./assets/logo.png','./assets/pens.png','./assets/icon-192.png','./assets/icon-512.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(SHELL.map(url => cache.add(url).catch(() => {})))));
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (/firestore\.googleapis\.com|identitytoolkit|securetoken|firebaseinstallations|google-analytics|googletagmanager/.test(url.host)) return;
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return;

  event.respondWith(fetch(request).then(response => {
    if (response && (response.ok || response.type === 'opaque')) {
      const copy = response.clone();
      caches.open(CACHE).then(cache => cache.put(request, copy)).catch(() => {});
    }
    return response;
  }).catch(() => caches.match(request, {ignoreSearch:true}).then(hit => hit || (request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});

self.addEventListener('push', event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; }
  catch { payload = {notification:{body:event.data ? event.data.text() : ''}}; }
  const notification = payload.notification || {};
  const data = payload.data || {};
  const title = notification.title || data.title || 'BSID 1-2 Wall';
  const url = data.url || (payload.fcmOptions && payload.fcmOptions.link) || notification.click_action || './';
  event.waitUntil(self.registration.showNotification(title, {
    body: notification.body || data.body || '', icon:'./assets/icon-192.png', badge:'./assets/icon-192.png', data:{url}
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href;
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list => {
    for (const client of list) {
      if ('focus' in client) { client.navigate?.(target); return client.focus(); }
    }
    return clients.openWindow(target);
  }));
});
