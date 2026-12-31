const CACHE = 'kalyaki-v3'
const files = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './pencils.js',
  './pad.js',
  './child-mode.js',
  './recognize.js',
  './art.js',
  './manifest.webmanifest',
  './assets/sketches.bin',
  './assets/dragon.webp',
  './assets/sky.webp',
  './assets/nunito-cyrillic-wght-normal.woff2',
  './assets/nunito-latin-wght-normal.woff2',
  './assets/icon-180.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/maskable.png',
]
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith('kalyaki-') && key !== CACHE).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const saved = await cache.match(request, { ignoreSearch: request.mode === 'navigate' })
      return saved || fetch(request)
    }),
  )
})
