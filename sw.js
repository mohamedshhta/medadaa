// =====================================================================
//  مداد — Service Worker
//  - البرنامج بيفتح فوراً من الكاش (حتى من غير نت)
//  - أي نسخة جديدة بتتنزل في الخلفية، والبرنامج بيعرض "تحديث متاح"
//  - طلبات Supabase (أي حاجة من دومين تاني) مش بتعدي على الكاش خالص
// =====================================================================
const V = 'madad-37e0e0521cb6';
const CORE = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable.png', './icon-180.png', './favicon-32.png'];

self.addEventListener('install', e => {
  // cache: 'reload' عشان ما ياخدش نسخة قديمة من كاش المتصفح العادي
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith('madad-') && k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// الصفحة بتبعت 'skipWaiting' لما المستخدم يضغط "تحديث"
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;           // Supabase وأي دومين خارجي: من الشبكة مباشرة
  const scope = new URL(self.registration.scope).pathname;
  const isApp = u.pathname === scope || u.pathname === scope + 'index.html';
  if (r.mode === 'navigate' && !isApp) return;              // ملفات زي madad.apk و privacy.html: من الشبكة زي ما هي
  if (r.mode === 'navigate') {                               // فتح البرنامج: من الكاش فوراً
    e.respondWith(caches.match('./index.html').then(c => c || fetch(r)));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(c => c || fetch(r)));
});
