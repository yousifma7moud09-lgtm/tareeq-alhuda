/* =========================================================
   طريق الهدى — النواة: أدوات، تخزين، مواقيت، تقويم، راوتر، الرئيسية
   ========================================================= */
window.PAGES = window.PAGES || {};

(function () {
  "use strict";

  /* ---------- أدوات عامة ---------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const AR_D = "٠١٢٣٤٥٦٧٨٩";
  const ar = (s) => String(s).replace(/[0-9]/g, (d) => AR_D[+d]);
  const pad = (n) => (n < 10 ? "0" + n : "" + n);

  const S = {
    get(k, d) {
      try { const v = localStorage.getItem("th_" + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set(k, v) { try { localStorage.setItem("th_" + k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem("th_" + k); } catch (e) {} }
  };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function toast(msg) {
    let t = $("#toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1900);
  }

  /* ---------- أيقونات ---------- */
  const P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h5v18H6a2 2 0 0 1-2-2z"/><path d="M20 5a2 2 0 0 0-2-2h-5v18h5a2 2 0 0 0 2-2z"/>',
    bookOpen: '<path d="M3 5.5C3 4.7 3.7 4 4.5 4H10v15H4.5A1.5 1.5 0 0 0 3 20.5z"/><path d="M21 5.5c0-.8-.7-1.5-1.5-1.5H14v15h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    beads: '<circle cx="12" cy="3.5" r="1.5"/><circle cx="18.5" cy="8" r="1.5"/><circle cx="19" cy="15" r="1.5"/><circle cx="12" cy="20" r="1.5"/><circle cx="5" cy="15" r="1.5"/><circle cx="5.5" cy="8" r="1.5"/>',
    moon: '<path d="M20 14a8 8 0 1 1-9-11 6.5 6.5 0 0 0 9 11z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/>',
    sunrise: '<path d="M12 3v5M5 12a7 7 0 0 1 14 0"/><path d="M3 18h18M6 21h12"/><path d="M4.5 9.5l1.4 1.4M19.5 9.5l-1.4 1.4"/>',
    cloud: '<path d="M7 18a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.4 1.5A3.5 3.5 0 0 1 17.5 18z"/>',
    hands: '<path d="M8 13V6a1.6 1.6 0 0 1 3.2 0v5"/><path d="M11.2 11V4.6a1.6 1.6 0 0 1 3.2 0V11"/><path d="M14.4 11V7a1.6 1.6 0 0 1 3.2 0v7a6 6 0 0 1-6 6h-1.2A6 6 0 0 1 4.4 14v-2a1.6 1.6 0 0 1 3.2 0"/>',
    hadith: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    mosque: '<path d="M4 21V11l8-6 8 6v10"/><path d="M9 21v-5h6v5"/><path d="M12 2v3"/>',
    scroll: '<path d="M6 3h11a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6"/><path d="M6 3a2 2 0 0 0 0 4h11"/><path d="M9 11h7M9 15h5"/>',
    scale: '<path d="M12 4v16M5 20h14"/><path d="M6 8h12"/><path d="M6 8l-2.5 6h5z"/><path d="M18 8l-2.5 6h5z"/>',
    star: '<path d="M12 3l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4 4 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    library: '<path d="M4 20V6a2 2 0 0 1 2-2h3v16H6a2 2 0 0 0-2 2z"/><path d="M11 20V4h4v16z"/><path d="M17.5 20L19 6l3 .5L20.5 20z"/>',
    kaaba: '<rect x="5" y="4" width="14" height="16" rx="1.5"/><path d="M5 9h14"/><path d="M9 20v-4h6v4"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    calc: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h.01M8 15h2M12 15h2M16 15h.01M8 19h6"/>',
    balance: '<path d="M12 3v18M6 21h12"/><path d="M6 6h12"/><path d="M6 6L3.5 12h5z"/><path d="M18 6l-2.5 6h5z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M8 8V5a2 2 0 0 1 2-2h6"/><circle cx="9" cy="14" r="2"/><path d="M15 12h3M15 16h3"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9 2 2 0 1 1-2.8 2.8 1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2 2 2 0 1 1-2.8-2.8A1.7 1.7 0 0 0 4.6 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9 2 2 0 1 1 2.8-2.8A1.7 1.7 0 0 0 11.5 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2 2 2 0 1 1 2.8 2.8A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    location: '<path d="M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    palette: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="9" r="1"/><circle cx="9.5" cy="14.5" r="1"/>',
    heart: '<path d="M12 20s-7-4.6-7-9.2A4 4 0 0 1 12 8a4 4 0 0 1 7 2.8C19 15.4 12 20 12 20z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    download: '<path d="M12 4v11"/><path d="M8 11l4 4 4-4"/><path d="M5 20h14"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18M12 8v13"/><path d="M12 8S9 3 7 5s2 3 5 3 5-1 3-3-3 3-3 3z"/>'
  };
  const svg = (n, cls) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : "") + ">" + (P[n] || "") + "</svg>";

  /* ---------- المواقيت ---------- */
  const PRAYERS = [
    { key: "Fajr", label: "الفجر", icon: "moon" },
    { key: "Sunrise", label: "الشروق", icon: "sunrise" },
    { key: "Dhuhr", label: "الظهر", icon: "sun" },
    { key: "Asr", label: "العصر", icon: "cloud" },
    { key: "Maghrib", label: "المغرب", icon: "sunrise" },
    { key: "Isha", label: "العشاء", icon: "moon" }
  ];

  const rad = (d) => (d * Math.PI) / 180;
  const deg = (r) => (r * 180) / Math.PI;

  function sunPos(date) {
    const jd = date.getTime() / 86400000 + 2440587.5;
    const D = jd - 2451545.0;
    const g = (357.529 + 0.98560028 * D) % 360;
    const q = (280.459 + 0.98564736 * D) % 360;
    const L = (q + 1.915 * Math.sin(rad(g)) + 0.02 * Math.sin(rad(2 * g))) % 360;
    const e = 23.439 - 0.00000036 * D;
    const RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
    const decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
    const EqT = q / 15 - ((RA + 24) % 24);
    return { decl: decl, EqT: EqT };
  }

  function hourAngle(angle, lat, decl) {
    const c = (-Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
      (Math.cos(rad(lat)) * Math.cos(rad(decl)));
    if (c > 1 || c < -1) return null;
    return deg(Math.acos(c)) / 15;
  }

  // حساب محلي احتياطي عند تعذر الاتصال
  function localTimes(date, lat, lon) {
    if (window.PrayerLocal) {
      return window.PrayerLocal.compute({
        lat: lat, lon: lon, date: date,
        tzOffset: -date.getTimezoneOffset() / 60,
        method: APP.prayer.method, school: APP.prayer.school
      });
    }
    const sp = sunPos(date);
    const tz = -date.getTimezoneOffset() / 60;
    const noon = 12 + tz - lon / 15 - sp.EqT;
    const asrAngle = -deg(Math.atan(1 / (1 + Math.tan(rad(Math.abs(lat - sp.decl))))));
    const at = (ang) => { const h = hourAngle(ang, lat, sp.decl); return h === null ? null : noon + h; };
    const before = (ang) => { const h = hourAngle(ang, lat, sp.decl); return h === null ? null : noon - h; };
    const out = {
      Fajr: before(19.5), Sunrise: before(0.833), Dhuhr: noon + 1 / 60,
      Asr: at(asrAngle), Maghrib: at(0.833), Isha: at(17.5)
    };
    const res = {};
    Object.keys(out).forEach((k) => {
      if (out[k] === null) { res[k] = null; return; }
      let v = out[k]; if (v < 0) v += 24; if (v >= 24) v -= 24;
      res[k] = Math.round(v * 60);
    });
    return res;
  }

  const State = {
    coords: S.get("coords", null),
    place: S.get("place", ""),
    timings: null,
    source: "",
    hijri: "",
    theme: S.get("theme", "light"),
    quranFont: S.get("quranFont", 25)
  };

  function minutesFromHHMM(s) {
    if (!s) return null;
    const m = String(s).match(/(\d{1,2}):(\d{2})/);
    return m ? +m[1] * 60 + +m[2] : null;
  }

  function fmt12(min) {
    if (min == null) return "—";
    let h = Math.floor(min / 60) % 24, m = min % 60;
    const p = h >= 12 ? "م" : "ص";
    let h12 = h % 12; if (h12 === 0) h12 = 12;
    return ar(h12 + ":" + pad(m)) + " " + p;
  }

  function nextPrayer() {
    const t = State.timings; if (!t) return null;
    const now = new Date(); const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    for (const p of PRAYERS) {
      const v = t[p.key]; if (v == null) continue;
      if (v > mins) return { key: p.key, label: p.label, at: v, remain: v - mins };
    }
    const f = t.Fajr;
    return f == null ? null : { key: "Fajr", label: "الفجر", at: f, remain: 1440 - mins + f, tomorrow: true };
  }

  function applyTimings(obj, source) {
    State.timings = obj; State.source = source;
    document.dispatchEvent(new CustomEvent("timings:ready"));
  }

  function cacheKey() {
    const c = State.coords || { lat: 30.0444, lon: 31.2357 };
    const d = new Date();
    return "t_" + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "_" + c.lat.toFixed(2) + "_" + c.lon.toFixed(2);
  }

  function saveCache() {
    if (!State.timings) return;
    S.set(cacheKey(), { timings: State.timings, source: State.source, place: State.place });
  }

  function loadCached() {
    const c = S.get(cacheKey(), null);
    if (c && c.timings) { State.timings = c.timings; State.source = c.source || ""; if (c.place) State.place = c.place; return true; }
    return false;
  }

  async function fetchTimings() {
    const c = State.coords || { lat: 30.0444, lon: 31.2357 };
    const d = new Date();
    const url = APP.links.aladhan + "/timings/" + pad(d.getDate()) + "-" + pad(d.getMonth() + 1) + "-" + d.getFullYear() +
      "?latitude=" + c.lat + "&longitude=" + c.lon + "&method=" + APP.prayer.method + "&school=" + APP.prayer.school;
    try {
      const ctrl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 4000) : null;
      const r = await fetch(url, { cache: "no-store", signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      const j = await r.json();
      if (j && j.data && j.data.timings) {
        const t = {};
        PRAYERS.forEach((p) => { t[p.key] = minutesFromHHMM(j.data.timings[p.key]); });
        applyTimings(t, "api");
        if (j.data.date && j.data.date.hijri) {
          const h = j.data.date.hijri;
          State.hijri = ar(h.day) + " " + h.month.ar + " " + ar(h.year) + " هـ";
        }
        saveCache();
        return true;
      }
    } catch (e) {}
    // احتياطي: حساب محلي
    applyTimings(localTimes(d, c.lat, c.lon), "local");
    return false;
  }

  function hijriNow() {
    if (State.hijri) return State.hijri;
    try {
      return new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura",
        { day: "numeric", month: "long", year: "numeric" }).format(new Date()) + " هـ";
    } catch (e) { return ""; }
  }

  function hijriParts(date) {
    const fmt = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura",
      { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
    const p = fmt.formatToParts(date);
    const o = {};
    p.forEach((x) => { if (x.type !== "literal") o[x.type] = x.value; });
    return { day: +o.day, month: +o.month, year: +o.year };
  }

  const HIJRI_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

  function geolocate() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
        () => resolve(null),
        { timeout: 9000, maximumAge: 600000 }
      );
    });
  }

  async function reversePlace(lat, lon) {
    try {
      const r = await fetch("https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=" + lat + "&longitude=" + lon + "&localityLanguage=ar");
      const j = await r.json();
      return j.city || j.locality || j.principalSubdivision || "";
    } catch (e) { return ""; }
  }

  async function refreshLocation() {
    const c = await geolocate();
    if (c) {
      State.coords = c; S.set("coords", c);
      const p = await reversePlace(c.lat, c.lon);
      if (p) { State.place = p; S.set("place", p); }
      await fetchTimings();
    } else if (!State.timings) {
      await fetchTimings();
    }
  }

  /* ---------- الراوتر ---------- */
  function route() {
    const h = (location.hash || "#/home").replace(/^#\/?/, "");
    const parts = h.split("/");
    const key = parts[0] || "home";
    const arg = parts[1] || "";
    render(key, arg);
    window.scrollTo(0, 0);
  }

  function render(key, arg) {
    const app = $("#app");
    const page = PAGES[key];
    if (!page) { location.hash = "#/home"; return; }
    app.innerHTML = page.render(arg);
    const nav = $("#bottom-nav");
    if (nav) nav.style.display = page.nav === false ? "none" : "grid";
    document.documentElement.classList.toggle("ms-open", key === "quran" && !!arg);
    $$(".bn-item").forEach((b) => b.classList.toggle("active", b.dataset.k === (page.navKey || key)));
    if (page.init) page.init(arg);
    if (key !== "quran") stopSurahAudio();
    if (key !== "radio") stopRadio();
  }

  /* ---------- الرئيسية ---------- */
  const SERVICES = [
    { k: "quran", t: "القرآن الكريم", i: "book" },
    { k: "khatma", t: "ختمة القرآن", i: "bookOpen" },
    { k: "prayer", t: "مواقيت الصلاة", i: "clock" },
    { k: "qibla", t: "اتجاه القبلة", i: "compass" },
    { k: "tasbih", t: "المسبحة الذكية", i: "beads" },
    { k: "adhkar", t: "الأذكار", i: "moon" },
    { k: "duas", t: "الأدعية المأثورة", i: "hands" },
    { k: "hadith", t: "الأحاديث النبوية", i: "hadith" },
    { k: "mosques", t: "المساجد القريبة", i: "mosque" },
    { k: "seerah", t: "السيرة والهدي", i: "scroll" },
    { k: "fiqh", t: "الفقه الميسر", i: "scale" },
    { k: "stories", t: "قصص الأنبياء والصحابة", i: "star" },
    { k: "kids", t: "الطفل المسلم", i: "smile" },
    { k: "library", t: "المكتبة الإسلامية", i: "library" },
    { k: "hajj", t: "مناسك الحج", i: "kaaba" },
    { k: "names", t: "أسماء الله الحسنى", i: "star" },
    { k: "hijri", t: "التقويم الهجري", i: "calendar" },
    { k: "zakat", t: "حاسبة الزكاة", i: "calc" },
    { k: "inheritance", t: "حاسبة الميراث", i: "balance" },
    { k: "share", t: "مشاركة الأجر", i: "share" },
    { k: "radio", t: "إذاعة القرآن", i: "radio" }
  ];

  function journeyStats() {
    const j = S.get("journey", { date: "", prayers: [], dhikr: 0, pages: 0, days: 0 });
    const today = new Date().toDateString();
    if (j.date !== today) { j.date = today; j.prayers = []; j.dhikr = 0; j.pages = 0; S.set("journey", j); }
    const done = j.prayers.length;
    const pct = Math.min(100, Math.round((done / 5) * 60 + Math.min(j.dhikr, 33) / 33 * 20 + Math.min(j.pages, 4) / 4 * 20));
    return { j: j, pct: pct };
  }

  function prayerStripHTML() {
    const t = State.timings || {};
    const np = nextPrayer();
    return PRAYERS.map((p) => {
      const active = np && np.key === p.key && !np.tomorrow;
      return '<div class="ps-item' + (active ? " active" : "") + '">' +
        '<span class="ps-ic">' + svg(p.icon) + "</span>" +
        "<b>" + p.label + "</b><span>" + fmt12(t[p.key]) + "</span></div>";
    }).join("");
  }

  function countdownText() {
    const np = nextPrayer();
    if (!np) return "—";
    const total = Math.max(0, Math.round(np.remain * 60));
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  PAGES.home = {
    navKey: "home",
    render() {
      const t = State.timings || {};
      const np = nextPrayer();
      const js = journeyStats();
      const place = State.place || (State.coords ? "موقعك الحالي" : APP.prayer.city);
      const ded = (APP.showDedication && APP.dedication && APP.dedication.length)
        ? '<div class="brand-ded">' + esc(APP.dedication[0]) + "</div>" : "";
      return '' +
        '<header class="hero">' +
          '<div class="hero-top">' +
            '<div class="brand">' +
              "<h1>" + esc(APP.name) + "</h1>" +
              ded +
              '<div class="tag">' + esc(APP.tagline) + "</div>" +
            "</div>" +
            '<div class="hero-icons">' +
              '<button class="icon-btn" data-go="settings" aria-label="الإعدادات">' + svg("settings") + "</button>" +
              '<button class="icon-btn" id="themeBtn" aria-label="الوضع الليلي">' + svg("moon") + "</button>" +
              '<button class="icon-btn" data-go="share" aria-label="مشاركة الأجر">' + svg("gift") + "</button>" +
              '<button class="icon-btn" data-go="journey" aria-label="رحلتي">' + svg("check") + "</button>" +
            "</div>" +
          "</div>" +
          '<div class="prayer-hero">' +
            '<div class="ph-left">' +
              '<div class="ph-chip" data-go="tasbih"><span class="lbl">' + svg("beads") + " المسبحة</span>" + svg("right") + "</div>" +
              '<div class="ph-count"><div><div class="cap">المتبقي</div><div class="num" id="cd">' + countdownText() + "</div></div></div>" +
            "</div>" +
            '<div class="ph-right">' +
              '<div class="ph-loc"><span>' + svg("location") + " " + esc(place) + "</span><span>" + hijriNow() + "</span></div>" +
              '<div class="ph-next">القادمة: <b>' + (np ? np.label : "—") + "</b></div>" +
              '<div class="ph-time">' + (np ? fmt12(np.at) : "—") + "</div>" +
            "</div>" +
          "</div>" +
        "</header>" +
        '<div class="prayer-strip" data-go="prayer">' + prayerStripHTML() + "</div>" +
        '<div class="wrap">' +
          ded +
          '<div class="journey">' +
            '<div class="jt"><div><h3>رحلتي الإيمانية</h3><p>خطوات صغيرة.. لنستمر أجمل</p></div></div>' +
            '<button class="btn-primary" data-go="journey">متابعة رحلتي ' + svg("right") + "</button>" +
          "</div>" +
          '<div class="section-head"><h2>الأقسام والخدمات</h2><span class="count">' + ar(SERVICES.length) + " خدمة</span></div>" +
          '<div class="services">' + SERVICES.map((s) =>
            '<button class="service" data-go="' + s.k + '"><span class="si">' + svg(s.i) + "</span><span>" + s.t + "</span></button>"
          ).join("") + "</div>" +
          '<div class="istighfar" data-go="tasbih">' +
            "<div><h3>الاستغفار والتسبيح</h3><p>«سبحان الله وبحمده، سبحان الله العظيم»</p></div>" +
            '<button class="btn-primary">المسبحة ' + svg("right") + "</button>" +
          "</div>" +
        "</div>";
    },
    init() {
      const tick = () => {
        const el = $("#cd"); if (!el) return;
        el.textContent = countdownText();
        const strip = $(".prayer-strip");
        if (strip) strip.innerHTML = prayerStripHTML();
      };
      clearInterval(window._cdTimer);
      window._cdTimer = setInterval(tick, 1000);
      const tb = $("#themeBtn");
      if (tb) tb.onclick = () => { toggleTheme(); };
    }
  };

  /* ---------- الثيم ---------- */
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", State.theme);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", State.theme === "dark" ? "#051c15" : "#0a3a2a");
  }
  function toggleTheme() {
    State.theme = State.theme === "dark" ? "light" : "dark";
    S.set("theme", State.theme); applyTheme();
    toast(State.theme === "dark" ? "الوضع الليلي" : "الوضع النهاري");
  }

  /* ---------- شاشة البداية ---------- */
  function splash() {
    if (sessionStorage.getItem("th_splash")) return;
    sessionStorage.setItem("th_splash", "1");
    const d = document.createElement("div");
    d.className = "splash";
    d.innerHTML = '<div class="splash-inner">' +
      '<div class="splash-orn">' + svg("mosque") + "</div>" +
      "<h1>" + esc(APP.name) + "</h1>" +
      (APP.dedication.length ? '<div class="splash-ded-line">' + esc(APP.dedication[0]) + "</div>" : "") +
      '<p class="splash-tag">' + esc(APP.tagline) + "</p>" +
      '<div class="splash-bs">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' +
      "</div>";
    document.body.appendChild(d);
    const close = () => { d.classList.add("hide"); setTimeout(() => d.remove(), 500); };
    d.onclick = close;
    setTimeout(close, 2600);
  }

  /* ---------- الصوت ---------- */
  let surahAudio = null;
  function stopSurahAudio() { if (surahAudio) { surahAudio.pause(); surahAudio = null; } }
  let radioAudio = null;
  function stopRadio() { if (radioAudio) { radioAudio.pause(); radioAudio = null; } }

  /* ---------- تشغيل ---------- */
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-go]");
    if (el) { location.hash = "#/" + el.dataset.go; }
  });

  function boot() {
    applyTheme();
    splash();
    if (loadCached()) { /* عرض فوري من الكاش */ }
    route();
    window.addEventListener("hashchange", route);
    // تحديث المواقيت
    fetchTimings().then(() => { route(); document.dispatchEvent(new CustomEvent("timings:ready")); startAdhanWatch(); });
    document.addEventListener("timings:ready", startAdhanWatch);
    startReminderWatch();
    if (pushReady()) loadOneSignal();
    refreshLocation().then(() => { route(); document.dispatchEvent(new CustomEvent("timings:ready")); });
  }


  /* ================= الأذان والتنبيهات ================= */
  function adhanMode() { return S.get("adhan", "full"); }
  function setAdhanMode(m) { S.set("adhan", m); }

  let adhanAudio = null;
  function stopAdhan() {
    if (adhanAudio) { try { adhanAudio.pause(); } catch (e) {} adhanAudio = null; }
    const b = document.getElementById("adhanAlert"); if (b) b.remove();
  }
  function playAdhan() {
    try {
      adhanAudio = new Audio(APP.adhan.url);
      const r = adhanAudio.play();
      if (r && r.catch) r.catch(() => toast("المتصفح منع تشغيل الصوت — اضغط في أي مكان في الصفحة"));
    } catch (e) {}
  }
  function adhanBanner(p) {
    const old = document.getElementById("adhanAlert"); if (old) old.remove();
    const d = document.createElement("div");
    d.id = "adhanAlert"; d.className = "adhan-alert";
    d.innerHTML = '<div class="aa-main"><b>حان الآن وقت صلاة ' + esc(p.label) + "</b><span>" +
      esc(fmt12(State.timings ? State.timings[p.key] : null)) + "</span></div>" +
      '<button class="aa-stop" id="aaStop">إيقاف الأذان</button>' +
      '<button class="aa-x" id="aaClose" aria-label="إغلاق">✕</button>';
    document.body.appendChild(d);
    const st = document.getElementById("aaStop");
    if (st) st.onclick = stopAdhan;
    const x = document.getElementById("aaClose");
    if (x) x.onclick = () => d.remove();
    setTimeout(() => { if (document.body.contains(d)) d.remove(); }, 300000);
  }
  function fireAdhan(p) {
    const mode = adhanMode();
    if (mode === "off") return;
    if (mode === "full") playAdhan();
    adhanBanner(p);
    if (window.Notification && Notification.permission === "granted") {
      try {
        new Notification("حان وقت صلاة " + p.label, { body: "طريق الهدى — مواقيت الصلاة", tag: "adhan-" + p.key });
      } catch (e) {}
    }
  }
  let adhanTimer = null;
  function checkAdhan() {
    const t = State.timings; if (!t) return;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    const dk = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    PRAYERS.forEach((p) => {
      if (p.key === "Sunrise") return;
      const v = t[p.key]; if (v == null) return;
      if (mins >= v && mins - v < 1.2) {
        const k = "adhan_" + dk + "_" + p.key;
        if (S.get(k, false)) return;
        S.set(k, true);
        fireAdhan(p);
      }
    });
  }
  function startAdhanWatch() {
    if (adhanTimer) return;
    checkAdhan();
    adhanTimer = setInterval(checkAdhan, 20000);
    document.addEventListener("visibilitychange", checkAdhan);
  }

  /* ================= رقم الآية العام (للتلاوة) ================= */
  function ayahOffset(s) {
    if (!window.__ayOff) {
      const o = {}; let n = 0;
      (window.SURAHS || []).forEach((su) => { o[su.n] = n; n += su.ayahs.length; });
      window.__ayOff = o;
    }
    return window.__ayOff[s] || 0;
  }
  function ayahGlobal(s, a) { return ayahOffset(s) + a; }

  /* ================= تثبيت التطبيق (PWA) ================= */
  let installEvt = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; showInstallBar(); });
  function isStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }
  function canInstall() { return !!installEvt; }
  function promptInstall() {
    if (!installEvt) return Promise.resolve(false);
    installEvt.prompt();
    return Promise.resolve(installEvt.userChoice).catch(() => null).then(() => { installEvt = null; return true; });
  }
  function showInstallBar() {
    if (isStandalone() || S.get("installDismissed", false) || document.getElementById("installBar")) return;
    const d = document.createElement("div");
    d.id = "installBar"; d.className = "install-bar";
    d.innerHTML = '<span class="ib-ic">' + svg("download") + "</span>" +
      '<div class="ib-main"><b>ثبّت «' + esc(APP.name) + '»</b><span>يفتح كتطبيق مستقل بدون شريط المتصفح</span></div>' +
      '<button class="ib-go" id="ibGo">تثبيت</button>' +
      '<button class="ib-x" id="ibX" aria-label="إغلاق">✕</button>';
    document.body.appendChild(d);
    const go = document.getElementById("ibGo");
    if (go) go.onclick = () => { promptInstall().then(() => { const b = document.getElementById("installBar"); if (b) b.remove(); }); };
    const x = document.getElementById("ibX");
    if (x) x.onclick = () => { S.set("installDismissed", true); d.remove(); };
  }


  /* ================= الإشعارات (Web Push عبر OneSignal) ================= */
  function pushAppId() { return (APP.push && APP.push.appId) || ""; }
  function pushReady() { return !!pushAppId(); }
  function pushCityId() { return S.get("pushCity", "cairo"); }
  function setPushCity(id) { S.set("pushCity", id); syncPushTags(); }
  function reminderOn() { return S.get("reminderOn", false); }
  function reminderTime() { return S.get("reminderTime", (APP.push && APP.push.reminderDefault) || "20:00"); }
  function notifPermission() { return window.Notification ? Notification.permission : "unsupported"; }

  function loadOneSignal() {
    if (!pushReady() || window.__osLoaded) return;
    window.__osLoaded = true;
    window.OneSignalDeferred = window.OneSignalDeferred || [];
    OneSignalDeferred.push(function (OneSignal) {
      OneSignal.init({
        appId: pushAppId(),
        serviceWorkerPath: (APP.push && APP.push.workerPath) || "OneSignalSDKWorker.js",
        allowLocalhostAsSecureOrigin: false
      }).then(function () {
        try {
          OneSignal.Notifications.requestPermission();
          syncPushTags();
        } catch (e) {}
      });
    });
    var s = document.createElement("script");
    s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
    s.defer = true;
    document.head.appendChild(s);
  }
  function syncPushTags() {
    if (!pushReady() || !window.OneSignal) return;
    try {
      window.OneSignalDeferred = window.OneSignalDeferred || [];
      OneSignalDeferred.push(function (OneSignal) {
        OneSignal.User.addTags({
          city: pushCityId(),
          reminder: reminderOn() ? "on" : "off",
          reminder_time: reminderTime(),
          app: "tareeq-alhuda"
        });
      });
    } catch (e) {}
  }
  async function enablePush() {
    if (!pushReady()) return "disabled";
    loadOneSignal();
    if (!window.Notification) return "unsupported";
    try {
      const p = await Notification.requestPermission();
      return p;
    } catch (e) { return "error"; }
  }

  /* تذكير الورد — بيشتغل والتطبيق مفتوح فقط (بديل محلي لو الـpush مش متاح) */
  let reminderTimer = null;
  function checkReminder() {
    if (!reminderOn()) return;
    const now = new Date();
    const t = reminderTime().split(":");
    const target = +t[0] * 60 + +t[1];
    const mins = now.getHours() * 60 + now.getMinutes();
    const dk = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());
    const key = "wird_" + dk;
    if (mins >= target && mins - target < 1 && !S.get(key, false)) {
      S.set(key, true);
      toast("حان وقت وردك اليومي من القرآن");
      if (window.Notification && Notification.permission === "granted") {
        try { new Notification("حان وقت وردك اليومي", { body: "طريق الهدى — اقرأ وردك من القرآن", tag: "wird" }); } catch (e) {}
      }
    }
  }
  function startReminderWatch() {
    if (reminderTimer) return;
    checkReminder();
    reminderTimer = setInterval(checkReminder, 30000);
  }

  window.TH = {
    $: $, $$: $$, ar: ar, pad: pad, esc: esc, svg: svg, S: S, toast: toast,
    State: State, PRAYERS: PRAYERS, SERVICES: SERVICES,
    fmt12: fmt12, nextPrayer: nextPrayer, hijriNow: hijriNow, hijriParts: hijriParts,
    HIJRI_MONTHS: HIJRI_MONTHS, journeyStats: journeyStats, fetchTimings: fetchTimings,
    geolocate: geolocate, refreshLocation: refreshLocation, render: render,
    getSurahAudio: () => surahAudio, setSurahAudio: (a) => { surahAudio = a; },
    getRadio: () => radioAudio, setRadio: (a) => { radioAudio = a; },
    stopRadio: stopRadio, applyTheme: applyTheme, toggleTheme: toggleTheme,
    adhanMode: adhanMode, setAdhanMode: setAdhanMode, stopAdhan: stopAdhan, startAdhanWatch: startAdhanWatch,
    ayahGlobal: ayahGlobal, isStandalone: isStandalone, canInstall: canInstall,
    promptInstall: promptInstall, showInstallBar: showInstallBar,
    pushReady: pushReady, enablePush: enablePush, pushCityId: pushCityId, setPushCity: setPushCity,
    reminderOn: reminderOn, reminderTime: reminderTime, syncPushTags: syncPushTags,
    loadOneSignal: loadOneSignal, notifPermission: notifPermission, startReminderWatch: startReminderWatch
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
