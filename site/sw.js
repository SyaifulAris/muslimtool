const V = 'mt-__VERSI__', DATA = 'mt-data-1';
const TERAS = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/util.js', 'js/towns.js', 'js/waktu.js', 'js/solat.js', 'js/muka.js', 'js/kiblat.js', 'js/quran.js', 'js/zikir.js', 'js/lagi.js', 'vendor/solat-lib.js', 'fonts/jakarta.woff2', 'fonts/jakarta-ext.woff2', 'fonts/amiri-quran.woff2', 'icons/sprite.svg', 'icons/icon-192.png', 'data/zones.json', 'data/pilihan.json', 'img/quran.webp', 'data/solat/WLY01.json'];
addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(TERAS.map((u) => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((K) => Promise.all(K.filter((k) => k.startsWith('mt-') && k !== V && k !== DATA).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.includes('/data/')) {
    // Guna salinan tersimpan serta-merta, kemas kini di latar untuk bukaan seterusnya
    e.respondWith(caches.open(DATA).then(async (c) => {
      const ada = (await c.match(e.request)) || (await caches.match(e.request));
      const tetap = u.pathname.includes('/quran/');
      const baru = ada && tetap ? null : fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r; });
      if (ada) { if (baru) e.waitUntil(baru.catch(() => {})); return ada; }
      return baru;
    }));
    return;
  }
  if (e.request.mode === 'navigate') { e.respondWith(caches.match('index.html').then((r) => r || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).then((n) => { if (n.ok) { const k = n.clone(); caches.open(V).then((c) => c.put(e.request, k)); } return n; })));
});
addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then((c) => (c[0] ? c[0].focus() : clients.openWindow('./')))); });
