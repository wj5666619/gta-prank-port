/* 极简离线缓存：首屏静态资源 + 前段视频按需缓存
   策略：HTML 走网络优先（保证更新），静态资源 cache-first，视频首次请求后入库 */
const CORE = [
  './',
  './index.html',
  './studio.html',
  './config.js',
  './assets/css/app.css',
  './assets/css/setup.css',
  './assets/css/studio.css',
  './assets/css/fonts.css',
  './assets/js/sfx.js',
  './assets/js/setup.js',
  './assets/js/launch.js',
  './assets/js/presets.js',
  './assets/js/studio.js',
  './assets/vendor/qr/qrcode.js',
  './assets/vendor/qr/qrcode_UTF8.js',
  './assets/img/logo.svg',
  './assets/img/calibration.svg',
  './assets/img/cover.jpg',
  './assets/img/loading-1.jpg',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png',
];
const MEDIA = [
  './assets/media/cinema/loading.mp4',
  './assets/media/cinema/title.mp4',
  './assets/media/cinema/studio.mp4',
  './assets/media/cinema/opening.mp4',
  './assets/media/rickroll.mp4',
  './assets/media/rickroll.webm',
];
const CACHE = 'prank-port-v4';

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isDoc = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isDoc) {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  const isMedia = /\/assets\/media\//.test(req.url);
  if (isMedia) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    })));
    return;
  }
  // 带 ?v= 版本号的请求走「网络优先」：发版后必须能拿到新代码，离线时再退回缓存
  const versioned = new URL(req.url).searchParams.has('v');
  if (versioned) {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }

  // 静态资源忽略 ?v= 版本号也能命中缓存（带版本只是为了让浏览器绕过 HTTP 缓存）
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req)));
});
