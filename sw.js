/* service worker — التطبيق يشتغل أوفلاين بالكامل */
const VERSION = "tareeq-alhuda-v5";
const CORE = "./index.html";
const PRECACHE = [
  "./", "./index.html", "./manifest.json",
  "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png",
  "./assets/css/style.css",
  "./assets/js/config.js", "./assets/js/prayer-local.js",
  "./assets/js/quran-data.js", "./assets/js/quran-pages.js",
  "./assets/js/content-dhikr.js", "./assets/js/content-knowledge.js",
  "./assets/js/app-core.js", "./assets/js/app-pages1.js", "./assets/js/app-pages2.js"
];
const AUDIO_CACHE = "th-audio-v1";

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.all(PRECACHE.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.map((k) => (k === VERSION || k === AUDIO_CACHE) ? null : caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* الصوت: المستخدم بيطلب تحميل سورة → تتخزن في كاش منفصل */
self.addEventListener("message", (e) => {
  const data = e.data || {};
  if (data.type === "CACHE_AUDIO" && data.url) {
    const job = caches.open(AUDIO_CACHE).then((c) =>
      fetch(data.url, { mode: "cors" })
        .then((res) => { if (res && (res.status === 200 || res.type === "opaque")) return c.put(data.url, res.clone()); })
        .catch(() => null)
    ).then(() => {
      if (e.source) e.source.postMessage({ type: "AUDIO_CACHED", url: data.url });
    });
    e.waitUntil(job);
  }
  if (data.type === "PING") {
    if (e.source) e.source.postMessage({ type: "PONG" });
  }
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // طلبات الصفحة: الشبكة أولاً ثم النسخة المحفوظة (يفتح أوفلاين)
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).catch(() => caches.match(CORE).then((r) => r || caches.match("./")))
    );
    return;
  }

  // ملفات الموقع: من الكاش الأول
  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const cp = res.clone();
            caches.open(VERSION).then((c) => c.put(req, cp));
          }
          return res;
        }).catch(() => hit);
      })
    );
    return;
  }

  // الصوت المحمّل مسبقاً (تلاوة/أذان/إذاعة) من الكاش
  if (/\.(mp3|m4a|ogg|wav)$/i.test(url.pathname) || /audio|adhans|quran/i.test(url.href)) {
    e.respondWith(
      caches.match(req.url, { ignoreSearch: true }).then((hit) => hit || fetch(req))
    );
  }
});
