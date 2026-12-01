const CACHE = 'dweep-sos-shell-v1'
self.addEventListener('install', event => { self.skipWaiting(); event.waitUntil(caches.open(CACHE)) })
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()) })
self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_SOS_SHELL' || !Array.isArray(event.data.urls)) return
  const urls = event.data.urls.filter(path => path === '/' || path === '/sos/directory.json' || /^\/assets\/[a-zA-Z0-9/_-]+\.(js|css)$/.test(path))
  event.waitUntil(caches.open(CACHE).then(cache => Promise.allSettled(urls.map(path => cache.add(path)))))
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin || event.request.method !== 'GET') return
  if (event.request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(fetch(event.request).catch(async () => (await caches.open(CACHE)).match('/')))
  } else if (url.pathname === '/sos/directory.json') {
    event.respondWith(fetch(event.request).catch(async () => (await caches.open(CACHE)).match('/sos/directory.json')))
  } else if (/^\/assets\/.*\.(js|css)$/.test(url.pathname)) {
    event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)))
  }
})
