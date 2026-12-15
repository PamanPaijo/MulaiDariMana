// Service worker: simpan semua berkas game agar bisa dimainkan tanpa internet.
const CACHE = 'mulai-dari-mana-v1';
const FILES = [
  './',
  './manifest.webmanifest',
  './actors.js',
  './audio.js',
  './bab1418.js',
  './bab1921.js',
  './bab45.js',
  './bab678.js',
  './bab913.js',
  './builder.js',
  './chatter.js',
  './content.js',
  './content45.js',
  './content678.js',
  './content913.js',
  './fonts/fredoka-latin-500-normal.woff2',
  './fonts/fredoka-latin-600-normal.woff2',
  './fonts/fredoka-latin-700-normal.woff2',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-192.png',
  './icons/maskable-512.png',
  './img/home-land.jpg',
  './img/home-port.jpg',
  './index.html',
  './main.js',
  './rules.js',
  './style.css',
  './three/three.core.js',
  './three/three.module.js',
  './world.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
