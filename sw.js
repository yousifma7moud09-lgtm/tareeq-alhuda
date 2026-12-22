/* service worker — التطبيق يشتغل أوفلاين بالكامل
   ملاحظة: كل الكاشات هنا مسبوقة باسم التطبيق فقط، ومفيش أي لمس لكاشات
   تطبيقات تانية على نفس الأصل (مثال: lumina-store, noor-quran). */

const PREFIX = "tareeq-alhuda-";
const VERSION = PREFIX + "core-v6";
const AUDIO_CACHE = PREFIX + "audio-v1";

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

/* فتح كاش التطبيق فقط — أبدًا caches.match العام اللي بيدوّر في كاشات غيرنا */
function openCache(name) { return caches.open(name); }
function matchIn(name, req) {
  return openCache(name).then((c) => c.match(req, { ignoreSearch: false })).catch(() => null);
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await openCache(VERSION);
    // لو أي ملف أساسي فشل تحميله، التثبيت كله يفشل والنسخة القديمة تفضل شغالة
    await cache.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" })));
    // تأكيد إن كل الملفات الأساسية فعلًا في الكاش قبل ما نستلم
    for (const u of PRECACHE) {
      const hit = await cache.match(new URL(u, self.location.href).href, { ignoreSearch: true });
      if (!hit) throw new Error("precache missing: " + u);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    // نمسح كاشات التطبيق القديمة فقط (اللي بادئها tareeq-alhuda-)
    await Promise.all(keys.map((k) => {
      if (k.indexOf(PREFIX) === 0 && k !== VERSION && k !== AUDIO_CACHE) return caches.delete(k);
      return null;
    }));
    await self.clients.claim();
  })());
});

/* تحميل الصوت للأوفلاين: بنأكد النجاح بعد ما الكتابة في الكاش تنجح فعلًا */
self.addEventListener("message", (event) => {
  const data = event.data || {};
  const reply = (msg) => { if (event.source) event.source.postMessage(msg); };

  if (data.type === "PING") { reply({ type: "PONG", version: VERSION }); return; }

  if (data.type === "CACHE_AUDIO" && data.url) {
    event.waitUntil((async () => {
      const url = data.url;
      try {
        // بعض مصادر الصوت مش بتسمح بـCORS، فبنجرب cors الأول وبعدين no-cors
        let res = null;
        try {
          const r1 = await fetch(url, { mode: "cors", cache: "no-store" });
          if (r1 && r1.ok) res = r1;
        } catch (e) { res = null; }
        if (!res) {
          const r2 = await fetch(url, { mode: "no-cors", cache: "no-store" });
          if (r2 && (r2.type === "opaque" || r2.ok)) res = r2;
          else if (r2) throw new Error("HTTP " + r2.status);
          else throw new Error("no response");
        }
        const cache = await openCache(AUDIO_CACHE);
        await cache.put(url, res.clone());
        const saved = await cache.match(url);
        if (!saved) throw new Error("not stored");
        // ملاحظة: الردود opaque مبتعرضش الحالة ولا الحجم، فالتحقق النهائي
        // إن الصوت بيتحمّل فعلًا بيحصل في التطبيق، ولو فشل بيطلب حذفه من الكاش
        reply({ type: "AUDIO_CACHED", url: url });
      } catch (err) {
        reply({ type: "AUDIO_FAILED", url: url, reason: String((err && err.message) || err) });
      }
    })());
    return;
  }

  if (data.type === "AUDIO_DELETE" && data.url) {
    event.waitUntil((async () => {
      try {
        const cache = await openCache(AUDIO_CACHE);
        await cache.delete(data.url);
        reply({ type: "AUDIO_DELETED", url: data.url });
      } catch (e) {
        reply({ type: "AUDIO_DELETE_FAILED", url: data.url });
      }
    })());
    return;
  }

  if (data.type === "AUDIO_STATUS" && data.urls) {
    event.waitUntil((async () => {
      const cache = await openCache(AUDIO_CACHE);
      const out = {};
      for (const u of data.urls) out[u] = !!(await cache.match(u));
      reply({ type: "AUDIO_STATUS_RESULT", status: out });
    })());
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // طلبات الصفحة: الشبكة أولاً ثم النسخة المحفوظة
  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(req);
      } catch (e) {
        const hit = (await matchIn(VERSION, CORE)) || (await matchIn(VERSION, "./"));
        if (hit) return hit;
        throw e;
      }
    })());
    return;
  }

  // ملفات الموقع: من كاش التطبيق أولاً
  if (url.origin === location.origin) {
    event.respondWith((async () => {
      const hit = await matchIn(VERSION, req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res && res.status === 200 && res.type === "basic") {
        const cp = res.clone();
        openCache(VERSION).then((c) => c.put(req, cp)).catch(() => {});
      }
      return res;
    })());
    return;
  }

  // الصوت: من كاش الصوت بتاع التطبيق بس
  if (/\.(mp3|m4a|ogg|wav)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const hit = await matchIn(AUDIO_CACHE, req);
      return hit || fetch(req);
    })());
  }
});
