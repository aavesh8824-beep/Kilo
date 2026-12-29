const CACHE_NAME = "revpilot-shell-v11"
const STATIC_ASSETS = ["/", "/manifest.webmanifest", "/revpilot-mark.jpg?v=11", "/icon.svg?v=11", "/icon-192.png?v=11", "/icon-512.png?v=11"]

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => undefined)
  )
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  )
  self.clients.claim()
})

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  // Never cache cross-origin or authenticated API calls
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cached = await caches.match(request)
      return cached || caches.match("/")
    })
  )
})
