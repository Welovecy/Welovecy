/* We Love Cyprus service worker: pages network-first with an offline fallback, static files cache-first. */
const VERSION = "wlc-v3";
/** How long to wait for the network before showing the copy already on the phone. */
const WAIT = 1500;
const OFFLINE = "/offline";
const PRECACHE = [OFFLINE, "/img/aphrodite-rock.jpg", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: fresh from the network, but if that takes longer than WAIT and we have this page saved, show the saved copy
  // straight away (the fresh one still lands in the cache for next time). Offline: saved copy or the offline page.
  if (req.mode === "navigate") {
    const net = fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    });
    e.waitUntil(net.catch(() => {}));
    e.respondWith(
      caches.match(req).then((hit) => {
        if (!hit) return net.catch(() => caches.match(OFFLINE));
        const slow = new Promise((ok) => setTimeout(() => ok(hit), WAIT));
        return Promise.race([net.catch(() => hit), slow]);
      })
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/img/") || url.pathname.startsWith("/icons/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return res;
      }))
    );
  }
});
