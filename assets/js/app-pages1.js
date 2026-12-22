function ayahWord(n){ if(n===1) return "آية"; if(n===2) return "آيتان"; if(n>=3&&n<=10) return "آيات"; return "آية"; }
/* =========================================================
   صفحات: القرآن، الختمة، المواقيت، القبلة، المسبحة، الأذكار، الأدعية، الأحاديث
   ========================================================= */
(function () {
  "use strict";
  const { $, $$, ar, esc, svg, S, toast, State, PRAYERS, fmt12, hijriNow } = TH;

  /* ============ القرآن الكريم ============ */
  const SURAHS = window.QURAN_DATA.surahs;

  function head(title, back) {
    return '<div class="page-head"><button class="back-btn" data-go="' + (back || "home") + '">' + svg("right") + "</button>" +
      "<h2>" + esc(title) + "</h2></div>";
  }

  /* ---- فهرس الآيات المسطح + حدود صفحات المصحف ---- */
  const FLAT = (() => {
    const out = [];
    SURAHS.forEach((s) => s.ayahs.forEach((t, i) => out.push({ s: s.n, a: i + 1, t: t })));
    return out;
  })();
  const MP = window.QURAN_PAGES || { starts: [0], juz: [0], total: 1 };
  const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  function flatIndex(s, a) {
    let idx = 0;
    for (let i = 0; i < s - 1; i++) idx += SURAHS[i].ayahs.length;
    return idx + (a - 1);
  }
  function pageOfIndex(idx) {
    let lo = 0, hi = MP.starts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (MP.starts[mid] <= idx) lo = mid; else hi = mid - 1; }
    return lo + 1;
  }
  function surahPage(n) { return pageOfIndex(flatIndex(n, 1)); }
  function juzOfIndex(idx) {
    let j = 1;
    for (let k = 0; k < MP.juz.length; k++) if (MP.juz[k] <= idx) j = k + 1;
    return j;
  }
  function pageRange(p) {
    const from = MP.starts[p - 1];
    const to = p < MP.total ? MP.starts[p] : FLAT.length;
    return [from, to];
  }
  function pageSurahNums(p) {
    const r = pageRange(p), out = [];
    for (let i = r[0]; i < r[1]; i++) if (out.indexOf(FLAT[i].s) < 0) out.push(FLAT[i].s);
    return out;
  }
  function mushafPageHTML(p) {
    const r = pageRange(p);
    let html = "", lastS = 0;
    for (let i = r[0]; i < r[1]; i++) {
      const v = FLAT[i];
      if (v.a === 1) {
        lastS = v.s;
        html += '<div class="ms-surah">سورة ' + esc(SURAHS[v.s - 1].name) + "</div>";
        if (v.s !== 1 && v.s !== 9) html += '<div class="ms-basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>';
      }
      html += '<span class="ayah" data-s="' + v.s + '" data-a="' + v.a + '">' + v.t +
        ' <span class="anum">' + ar(v.a) + "</span></span> ";
    }
    return html;
  }

  PAGES.quran = {
    navKey: "quran",
    render(arg) {
      if (arg) return mushafView(+arg);
      const last = +S.get("lastPage", 1) || 1;
      return head("القرآن الكريم", "home") +
        '<div class="page-body">' +
        '<div class="card row between" data-go="quran/' + last + '">' +
          '<div><b>متابعة القراءة</b><div class="muted">صفحة ' + ar(last) + " من " + ar(MP.total) + "</div></div>" +
          '<span class="badge">' + svg("play") + "</span></div>" +
        '<div class="row" style="gap:8px;margin-bottom:10px">' +
          '<input id="pgInput" class="ms-input" type="number" inputmode="numeric" min="1" max="' + MP.total + '" placeholder="رقم الصفحة (١ - ' + MP.total + ')" />' +
          '<button class="btn-primary" id="pgGo" style="flex:0 0 92px">انتقل</button>' +
        "</div>" +
        '<div class="search-box">' + svg("search") + '<input id="qsearch" placeholder="ابحث باسم السورة أو رقمها" /></div>' +
        '<div id="surahList">' + surahListHTML("") + "</div>" +
        "</div>";
    },
    init(arg) {
      if (arg) return mushafInit(+arg);
      const inp = $("#qsearch");
      if (inp) inp.oninput = () => { $("#surahList").innerHTML = surahListHTML(inp.value.trim()); };
      const go = $("#pgGo"), pi = $("#pgInput");
      if (go && pi) go.onclick = () => {
        const n = parseInt(pi.value, 10);
        if (n >= 1 && n <= MP.total) location.hash = "#/quran/" + n;
        else toast("أدخل رقم صفحة بين ١ و " + ar(MP.total));
      };
    }
  };

  function surahListHTML(q) {
    const list = SURAHS.filter((s) => !q || s.name.includes(q) || String(s.n) === q || (s.en || "").toLowerCase().includes(q.toLowerCase()));
    if (!list.length) return '<div class="empty">لا توجد سورة بهذا الاسم</div>';
    return list.map((s) =>
      '<div class="list-item" data-go="quran/' + surahPage(s.n) + '">' +
      '<div class="li-num">' + ar(s.n) + "</div>" +
      '<div class="li-main"><h4>' + esc(s.name) + "</h4><p>" + (s.type === "Medinan" ? "مدنية" : "مكية") + " • " + ar(s.ayahs.length) + " " + ayahWord(s.ayahs.length) + " • ص " + ar(surahPage(s.n)) + "</p></div>" +
      svg("right") + "</div>").join("");
  }

  function mushafView(p) {
    p = Math.min(MP.total, Math.max(1, p | 0));
    const jz = juzOfIndex(MP.starts[p - 1]);
    const names = pageSurahNums(p).map((n) => SURAHS[n - 1].name).join(" • ");
    return '<div class="ms-view">' +
      '<div class="page-head">' +
        '<button class="back-btn" data-go="quran">' + svg("right") + "</button>" +
        '<h2 id="msTitle" style="font-size:16px">' + esc(names) + "</h2>" +
        '<span style="width:38px"></span>' +
      "</div>" +
      '<div class="ms-top"><span class="badge" id="msJuz">الجزء ' + ar(jz) + "</span>" +
        '<div class="row" style="gap:6px">' +
          '<button class="btn-soft" id="msDl">' + svg("download") + " تحميل</button>" +
          '<button class="btn-soft" id="msMode">' + (TH.S.get("msMode", "surah") === "ayah" ? "آية آية" : "السورة") + "</button>" +
          '<button class="btn-soft" id="playSurah">' + svg("play") + " تلاوة</button>" +
        "</div></div>" +
      '<div class="ms-frame"><div class="mushaf" id="mushaf"><div class="mushaf-page" id="mpage">' +
        mushafPageHTML(p) + "</div></div></div>" +
      '<div class="ms-bar">' +
        '<button class="ms-nav" id="pgPrev">' + svg("right") + " السابق</button>" +
        '<button class="ms-no" id="pgJump">صفحة ' + ar(p) + " / " + ar(MP.total) + "</button>" +
        '<button class="ms-nav" id="pgNext">التالي <span class="flip">' + svg("right") + "</span></button>" +
      "</div></div>";
  }

  /* ملاءمة الصفحة للشاشة: أكبر خط يخلي الصفحة تدخل كاملة بدون سكرول */
  function fitMushafPage() {
    const box = document.getElementById("mpage");
    if (!box) return;
    const maxFs = 46, minFs = 10;
    box.style.fontSize = maxFs + "px";
    if (box.scrollHeight <= box.clientHeight + 1) return;
    let lo = minFs, hi = maxFs, best = minFs;
    for (let i = 0; i < 12; i++) {
      const mid = (lo + hi) / 2;
      box.style.fontSize = mid + "px";
      if (box.scrollHeight <= box.clientHeight + 1) { best = mid; lo = mid; }
      else { hi = mid; }
    }
    box.style.fontSize = Math.floor(best * 10) / 10 + "px";
  }

  function mushafInit(p) {
    let cur = Math.min(MP.total, Math.max(1, p | 0));
    const mpage = $("#mpage"), numEl = $("#pgJump");
    const playBtn = $("#playSurah");
    let audio = null;

    function paint() {
      if (mpage) mpage.innerHTML = mushafPageHTML(cur);
      if (numEl) numEl.textContent = "صفحة " + ar(cur) + " / " + ar(MP.total);
      const t = $("#msTitle");
      if (t) t.textContent = pageSurahNums(cur).map((n) => SURAHS[n - 1].name).join(" • ");
      const jz = $("#msJuz");
      if (jz) jz.textContent = "الجزء " + ar(juzOfIndex(MP.starts[cur - 1]));
      S.set("lastPage", cur);
      if (playBtn) playBtn.innerHTML = svg("play") + " تلاوة";
      if (audio) { audio.pause(); audio = null; }
      clearPlaying();
      requestAnimationFrame(fitMushafPage);
    }
    function clearPlaying() {
      if (!mpage) return;
      mpage.querySelectorAll(".ayah.playing").forEach((e) => e.classList.remove("playing"));
    }
    function stopAll() {
      if (audio) { try { audio.pause(); } catch (e) {} audio = null; }
      clearPlaying();
      if (playBtn) playBtn.innerHTML = svg("play") + " تلاوة";
    }
    function go(d) {
      const nx = cur + d;
      if (nx < 1 || nx > MP.total) { toast(d > 0 ? "آخر صفحة" : "أول صفحة"); return; }
      cur = nx; paint();
      if (navigator.vibrate) navigator.vibrate(8);
    }
    const prev = $("#pgPrev"), next = $("#pgNext");
    if (prev) prev.onclick = () => go(-1);
    if (next) next.onclick = () => go(1);
    if (numEl) numEl.onclick = () => {
      const v = prompt("انتقل إلى صفحة (١ - " + MP.total + ")", String(cur));
      if (!v) return;
      const n = parseInt(String(v).replace(/[٠-٩]/g, (d) => AR_DIGITS.indexOf(d)), 10);
      if (n >= 1 && n <= MP.total) { cur = n; paint(); } else toast("رقم صفحة غير صحيح");
    };
    let mode = TH.S.get("msMode", "surah");
    const modeBtn = $("#msMode");
    function setMode(m) {
      mode = m; TH.S.set("msMode", m);
      if (modeBtn) modeBtn.textContent = m === "ayah" ? "آية آية" : "السورة";
    }
    setMode(mode);
    if (modeBtn) modeBtn.onclick = () => { stopAll(); setMode(mode === "ayah" ? "surah" : "ayah"); };

    function playSurah() {
      const n = pageSurahNums(cur)[0];
      audio = new Audio(APP.links.quranAudioSurah + n + ".mp3");
      TH.setSurahAudio(audio);
      audio.play().then(() => { playBtn.innerHTML = svg("pause") + " إيقاف"; })
        .catch(() => { toast("تعذر تشغيل التلاوة — تحقق من الاتصال"); stopAll(); });
      audio.onended = () => stopAll();
    }
    function playAyahFrom(startIdx) {
      const els = Array.from(mpage.querySelectorAll(".ayah"));
      if (!els.length) { toast("لا توجد آيات في هذه الصفحة"); return; }
      let i = startIdx || 0;
      const step = () => {
        if (i >= els.length) {
          stopAll();
          if (cur < MP.total) { go(1); setTimeout(() => { if (mpage.querySelectorAll(".ayah").length) playAyahFrom(0); }, 900); }
          return;
        }
        const el = els[i];
        clearPlaying();
        el.classList.add("playing");
        const s = +el.dataset.s, a = +el.dataset.a;
        audio = new Audio(APP.links.quranAudioAyah + TH.ayahGlobal(s, a) + ".mp3");
        TH.setSurahAudio(audio);
        playBtn.innerHTML = svg("pause") + " إيقاف";
        audio.onended = () => { i++; step(); };
        audio.onerror = () => { toast("تعذر تشغيل التلاوة — تحقق من الاتصال"); stopAll(); };
        audio.play().catch(() => { toast("تعذر تشغيل التلاوة — اضغط تاني"); stopAll(); });
      };
      step();
    }
    const dlBtn = $("#msDl");
    const surahUrl = (n) => APP.links.quranAudioSurah + n + ".mp3";
    function paintDl(state) {
      if (!dlBtn) return;
      const nums = pageSurahNums(cur);
      const all = nums.every((n) => TH.S.get("offlineSurah_" + n, false));
      if (state === "loading") dlBtn.innerHTML = svg("download") + " بيتحمّل…";
      else dlBtn.innerHTML = svg("download") + (all ? " محفوظة ✓" : " تحميل");
    }
    paintDl();
    // نسأل الكاش الحقيقي: هل السورة محفوظة فعلًا؟
    function askStatus() {
      if (!navigator.serviceWorker || !navigator.serviceWorker.controller) return;
      const urls = pageSurahNums(cur).map(surahUrl);
      navigator.serviceWorker.controller.postMessage({ type: "AUDIO_STATUS", urls: urls });
    }
    if (dlBtn) dlBtn.onclick = () => {
      if (!navigator.serviceWorker || !navigator.serviceWorker.controller) {
        toast("التحميل للأوفلاين بيشتغل لما التطبيق يتفتح من السيرفر");
        return;
      }
      const nums = pageSurahNums(cur);
      nums.forEach((n) => TH.S.set("offlineSurah_" + n, false));
      paintDl("loading");
      nums.forEach((n) => navigator.serviceWorker.controller.postMessage({ type: "CACHE_AUDIO", url: surahUrl(n) }));
      toast("جاري تحميل السورة للاستماع أوفلاين…");
    };
    if (!window.__msAudioMsg) {
      window.__msAudioMsg = true;
      navigator.serviceWorker && navigator.serviceWorker.addEventListener("message", (ev) => {
        const d = ev.data || {};
        if (d.type === "AUDIO_CACHED" && d.url) {
          // تأكيد نهائي: نجرب نشغّل الملف من الكاش فعلًا قبل ما نقول محفوظة
          const probe = new Audio(d.url);
          let settled = false;
          const ok = () => {
            if (settled) return; settled = true;
            const m = String(d.url).match(/audio-surah\/128\/[^/]+\/(\d+)\.mp3/);
            if (m) TH.S.set("offlineSurah_" + m[1], true);
            toast("تم حفظ التلاوة للاستماع أوفلاين ✓");
            if (document.getElementById("msDl")) paintDl();
          };
          const bad = () => {
            if (settled) return; settled = true;
            const m = String(d.url).match(/audio-surah\/128\/[^/]+\/(\d+)\.mp3/);
            if (m) TH.S.set("offlineSurah_" + m[1], false);
            if (navigator.serviceWorker.controller) {
              navigator.serviceWorker.controller.postMessage({ type: "AUDIO_DELETE", url: d.url });
            }
            toast("تعذر حفظ السورة — الملف مش بيتحمّل، جرّب تاني");
            if (document.getElementById("msDl")) paintDl();
          };
          probe.addEventListener("loadedmetadata", ok);
          probe.addEventListener("error", bad);
          setTimeout(() => { if (!settled) bad(); }, 15000);
          try { probe.load(); } catch (e) { bad(); }
        } else if (d.type === "AUDIO_FAILED" && d.url) {
          const m = String(d.url).match(/audio-surah\/128\/[^/]+\/(\d+)\.mp3/);
          if (m) TH.S.set("offlineSurah_" + m[1], false);
          toast("تعذر حفظ السورة — اتأكد من الاتصال وجرّب تاني");
          if (document.getElementById("msDl")) paintDl();
        } else if (d.type === "AUDIO_STATUS_RESULT" && d.status) {
          Object.keys(d.status).forEach((u) => {
            const m = String(u).match(/audio-surah\/128\/[^/]+\/(\d+)\.mp3/);
            if (m) TH.S.set("offlineSurah_" + m[1], !!d.status[u]);
          });
          if (document.getElementById("msDl")) paintDl();
        }
      });
    }
    askStatus();
    if (playBtn) playBtn.onclick = () => {
      if (audio && !audio.paused) { stopAll(); return; }
      if (mode === "ayah") playAyahFrom(0); else playSurah();
    };
    if (window.__msFit) {
      window.removeEventListener("resize", window.__msFit);
      window.removeEventListener("orientationchange", window.__msFit);
    }
    window.__msFit = () => requestAnimationFrame(fitMushafPage);
    window.addEventListener("resize", window.__msFit);
    window.addEventListener("orientationchange", window.__msFit);
    requestAnimationFrame(fitMushafPage);
    if (mpage) mpage.addEventListener("click", (e) => {
      const a = e.target.closest(".ayah");
      if (!a) return;
      S.set("lastRead", { s: +a.dataset.s, a: +a.dataset.a });
      toast("تم حفظ موضع القراءة");
    });
    /* تقليب بالإصبع */
    let sx = 0, sy = 0, st = 0;
    const area = $("#mushaf");
    if (area) {
      area.addEventListener("touchstart", (e) => { const t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); }, { passive: true });
      area.addEventListener("touchend", (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - sx, dy = t.clientY - sy;
        if (Date.now() - st > 900) return;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
        go(dx < 0 ? 1 : -1);
      }, { passive: true });
    }
    S.set("lastPage", cur);
  }

  /* ============ ختمة القرآن ============ */
  const JUZ = [
    [1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41],
    [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56],
    [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]
  ];

  PAGES.khatma = {
    render() {
      const k = S.get("khatma", { plan: 30, start: new Date().toDateString(), done: 0, total: 30 });
      const pct = Math.min(100, Math.round((k.done / k.total) * 100));
      const dayIndex = Math.min(k.total - 1, k.done);
      let portion;
      if (k.plan === 30) {
        const j = JUZ[dayIndex];
        portion = "الجزء " + ar(dayIndex + 1) + " — يبدأ من سورة " + SURAHS[j[0] - 1].name + " الآية " + ar(j[1]);
      } else {
        const pages = Math.ceil(604 / k.total);
        const from = dayIndex * pages + 1, to = Math.min(604, from + pages - 1);
        portion = "صفحات " + ar(from) + " إلى " + ar(to) + " من المصحف";
      }
      return head("ختمة القرآن", "home") +
        '<div class="page-body">' +
        '<div class="card">' +
          '<div class="row between"><b>خطتك: ' + ar(k.plan) + " يومًا</b><span class=\"badge\">" + ar(pct) + "٪</span></div>" +
          '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
          '<div class="muted mt8">أتممت ' + ar(k.done) + " من " + ar(k.total) + " يومًا</div>" +
        "</div>" +
        '<div class="card">' +
          "<h4 style=\"margin:0 0 6px\">ورد اليوم</h4>" +
          '<div class="muted">' + portion + "</div>" +
          '<button class="btn-primary mt12" id="kDone">أتممت ورد اليوم</button>' +
        "</div>" +
        '<div class="card"><h4 style="margin:0 0 8px">تغيير الخطة</h4>' +
        '<div class="chips" style="justify-content:flex-start">' +
        [30, 60, 90].map((p) => '<button class="chip' + (k.plan === p ? " active" : "") + '" data-plan="' + p + '">' + ar(p) + " يومًا</button>").join("") +
        "</div>" +
        '<p class="muted mt8">الخطة ٣٠ يومًا = جزء كل يوم. ٦٠ يومًا = نصف جزء. ٩٠ يومًا = عُشر القرآن تقريبًا.</p>' +
        "</div>" +
        '<div class="card"><h4 style="margin:0 0 6px">اقتراح</h4>' +
        '<p class="muted" style="margin:0">اقرأ وردك في وقت ثابت (بعد الفجر أو قبل النوم)، وابدأ بالاستعاذة، واقرأ بترتيل وتدبر. من قرأ حرفًا فله به حسنة.</p></div>' +
        "</div>";
    },
    init() {
      const k = S.get("khatma", { plan: 30, start: new Date().toDateString(), done: 0, total: 30 });
      $$("[data-plan]").forEach((b) => {
        b.onclick = () => {
          const p = +b.dataset.plan;
          S.set("khatma", { plan: p, start: new Date().toDateString(), done: 0, total: p });
          TH.render("khatma", "");
          toast("تم ضبط الخطة: " + ar(p) + " يومًا");
        };
      });
      const d = $("#kDone");
      if (d) d.onclick = () => {
        k.done = Math.min(k.total, k.done + 1);
        S.set("khatma", k);
        TH.render("khatma", "");
        toast(k.done >= k.total ? "تمت الختمة، تقبل الله" : "بارك الله فيك، أتممت ورد اليوم");
      };
    }
  };

  /* ============ مواقيت الصلاة ============ */
  PAGES.prayer = {
    navKey: "prayer",
    render() {
      const t = State.timings || {};
      const np = TH.nextPrayer();
      const rows = PRAYERS.map((p) => {
        const active = np && np.key === p.key && !np.tomorrow;
        return '<div class="list-item" style="' + (active ? "border-color:var(--green-500)" : "") + '">' +
          '<div class="li-num">' + svg(p.icon) + "</div>" +
          '<div class="li-main"><h4>' + p.label + "</h4>" +
          '<p>' + (active ? "الصلاة القادمة" : "") + "</p></div>" +
          '<b style="direction:ltr">' + fmt12(t[p.key]) + "</b></div>";
      }).join("");
      return head("مواقيت الصلاة", "home") +
        '<div class="page-body">' +
        '<div class="card row between">' +
          "<div><b>" + esc(State.place || APP.prayer.city) + "</b>" +
          '<div class="muted">' + hijriNow() + "</div></div>" +
          '<button class="btn-soft" id="relocate">' + svg("location") + " تحديد موقعي</button>" +
        "</div>" +
        '<div class="card" style="padding:6px 10px">' + rows + "</div>" +
        '<div class="card"><h4 style="margin:0 0 8px">بحث عن مدينة</h4>' +
        '<div class="row"><input id="cityInp" placeholder="اكتب اسم المدينة" style="flex:1;padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card-2);color:var(--text);font-family:inherit" />' +
        '<button class="btn-primary" id="cityBtn">بحث</button></div>' +
        '<p class="muted mt8">' + (State.source === "local" ? "المواقيت محسوبة تقديريًا على الجهاز لتعذر الاتصال." : "المواقيت من خدمة الأذان (طريقة الهيئة المصرية العامة للمساحة).") + "</p>" +
        "</div></div>";
    },
    init() {
      const r = $("#relocate");
      if (r) r.onclick = async () => {
        toast("جارٍ تحديد موقعك...");
        await TH.refreshLocation();
        TH.render("prayer", "");
        toast("تم تحديث المواقيت");
      };
      const b = $("#cityBtn");
      if (b) b.onclick = async () => {
        const city = ($("#cityInp").value || "").trim();
        if (!city) return;
        try {
          const d = new Date();
          const url = APP.links.aladhan + "/timings/" + TH.pad(d.getDate()) + "-" + TH.pad(d.getMonth() + 1) + "-" + d.getFullYear() +
            "?city=" + encodeURIComponent(city) + "&country=Egypt&method=" + APP.prayer.method;
          const j = await (await fetch(url)).json();
          if (j && j.data && j.data.timings) {
            const t = {};
            PRAYERS.forEach((p) => { t[p.key] = (function (s) { const m = String(s).match(/(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; })(j.data.timings[p.key]); });
            State.timings = t; State.place = city;
            S.set("place", city);
            TH.render("prayer", "");
            toast("تم تحديث مواقيت " + city);
          } else toast("لم أجد المدينة، جرب اسمًا آخر");
        } catch (e) { toast("تعذر البحث الآن"); }
      };
    }
  };

  /* ============ اتجاه القبلة ============ */
  const KAABA = { lat: 21.4225, lon: 39.8262 };
  function qiblaBearing(lat, lon) {
    const dL = (KAABA.lon - lon) * Math.PI / 180;
    const f1 = lat * Math.PI / 180, f2 = KAABA.lat * Math.PI / 180;
    const y = Math.sin(dL) * Math.cos(f2);
    const x = Math.cos(f1) * Math.sin(f2) - Math.sin(f1) * Math.cos(f2) * Math.cos(dL);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  PAGES.qibla = {
    render() {
      const c = State.coords;
      const bearing = c ? qiblaBearing(c.lat, c.lon) : null;
      return head("اتجاه القبلة", "home") +
        '<div class="page-body">' +
        '<div class="compass-wrap"><div class="compass"><div class="kaaba"></div>' +
        '<div class="needle" id="needle"></div>' +
        '<div class="deg" id="qdeg">' + (bearing ? ar(Math.round(bearing)) + "°" : "—") + "</div></div></div>" +
        '<div class="card center">' +
        (bearing ? "<b>القبلة على بُعد " + ar(Math.round(bearing)) + "° من الشمال</b>" : "<b>نحتاج موقعك لحساب الاتجاه</b>") +
        '<p class="muted">وجّه أعلى الهاتف نحو الشمال ثم اتّبع السهم. إذا لم يتحرك المؤشر فجهازك لا يدعم البوصلة، واستخدم الزاوية المكتوبة.</p>' +
        '<button class="btn-primary" id="enableCompass">تشغيل البوصلة</button>' +
        "</div>" +
        '<div class="card"><h4 style="margin:0 0 6px">كيف أضبط الاتجاه؟</h4>' +
        '<p class="muted" style="margin:0">ضع الهاتف أفقيًا، وابدأ من الشمال (٠°)، ثم دُر حتى تصل إلى الزاوية المذكورة. في مصر تكون القبلة عادة بين ١٣٦° و١٦٠° جنوب شرق.</p></div>' +
        "</div>";
    },
    init() {
      const btn = $("#enableCompass");
      const start = () => {
        const handler = (e) => {
          let heading = e.webkitCompassHeading;
          if (heading == null && e.alpha != null) heading = 360 - e.alpha;
          if (heading == null) return;
          const c = State.coords; if (!c) return;
          const b = qiblaBearing(c.lat, c.lon);
          const rot = (b - heading + 360) % 360;
          const n = $("#needle");
          if (n) n.style.transform = "rotate(" + rot + "deg)";
        };
        window.addEventListener("deviceorientationabsolute", handler, true);
        window.addEventListener("deviceorientation", handler, true);
        toast("حرّك الهاتف لتظهر البوصلة");
      };
      if (btn) btn.onclick = async () => {
        if (!State.coords) { toast("جارٍ تحديد موقعك..."); await TH.refreshLocation(); TH.render("qibla", ""); return; }
        if (typeof DeviceOrientationEvent !== "undefined" && DeviceOrientationEvent.requestPermission) {
          try { const p = await DeviceOrientationEvent.requestPermission(); if (p === "granted") start(); else toast("لم يُسمح باستخدام البوصلة"); }
          catch (e) { start(); }
        } else start();
      };
    }
  };

  /* ============ المسبحة ============ */
  const TASBIH_PRESETS = [
    { t: "الْحَمْدُ لِلَّهِ", target: 33 },
    { t: "سُبْحَانَ اللَّهِ", target: 33 },
    { t: "اللَّهُ أَكْبَرُ", target: 34 },
    { t: "لَا إِلَهَ إِلَّا اللَّهُ", target: 100 },
    { t: "أَسْتَغْفِرُ اللَّهَ", target: 100 },
    { t: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", target: 100 },
    { t: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ", target: 100 }
  ];

  PAGES.tasbih = {
    render() {
      // كل مرة تفتح الصفحة: الذكر الافتراضي «الحمد لله» (أول القايمة) والعداد من صفر
      const st = S.get("tasbih", { i: 0, n: 0, total: 0 });
      st.i = 0;
      st.n = 0;
      S.set("tasbih", st);
      const p = TASBIH_PRESETS[st.i] || TASBIH_PRESETS[0];
      return head("المسبحة الذكية", "home") +
        '<div class="page-body tasbih-wrap">' +
        '<div class="tasbih-dhikr">' + p.t + "</div>" +
        '<div class="tasbih-sub">الهدف ' + ar(p.target) + " — إجمالي اليوم " + ar(st.total || 0) + "</div>" +
        '<button class="tasbih-btn" id="tBtn"><div><div class="tasbih-count" id="tCount">' + ar(st.n) + '</div><div class="muted">اضغط للتسبيح</div></div></button>' +
        '<div class="row" style="justify-content:center;gap:10px">' +
        '<button class="btn-ghost" id="tReset">تصفير</button>' +
        '<button class="btn-ghost" id="tMinus">− واحد</button>' +
        "</div>" +
        '<div class="chips" id="tPresets">' +
        TASBIH_PRESETS.map((x, i) => '<button class="chip' + (i === st.i ? " active" : "") + '" data-i="' + i + '">' + x.t + "</button>").join("") +
        "</div>" +
        '<div class="card mt16"><p class="muted" style="margin:0">قال النبي ﷺ: «كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن: سبحان الله وبحمده، سبحان الله العظيم». متفق عليه.</p></div>' +
        "</div>";
    },
    init() {
      let st = S.get("tasbih", { i: 0, n: 0, total: 0 });
      st.i = 0; st.n = 0;
      const p = () => TASBIH_PRESETS[st.i] || TASBIH_PRESETS[0];
      const upd = () => {
        $("#tCount").textContent = ar(st.n);
        S.set("tasbih", st);
        const j = TH.journeyStats();
        j.j.dhikr = st.n; S.set("journey", j.j);
      };
      $("#tBtn").onclick = () => {
        st.n++; st.total = (st.total || 0) + 1;
        if (navigator.vibrate) navigator.vibrate(12);
        if (st.n === p().target) toast("بلغت " + ar(p().target) + " — تقبل الله");
        upd();
      };
      $("#tReset").onclick = () => { st.n = 0; upd(); toast("تم التصفير"); };
      $("#tMinus").onclick = () => { st.n = Math.max(0, st.n - 1); upd(); };
      $$("#tPresets .chip").forEach((b) => {
        b.onclick = () => { st.i = +b.dataset.i; st.n = 0; TH.render("tasbih", ""); };
      });
    }
  };

  /* ============ الأذكار ============ */
  PAGES.adhkar = {
    navKey: "adhkar",
    render(arg) {
      if (arg) return adhkarDetail(arg);
      return head("الأذكار", "home") +
        '<div class="page-body">' +
        window.ADHKAR.map((c) =>
          '<div class="list-item" data-go="adhkar/' + c.id + '">' +
          '<div class="li-num">' + svg(c.icon) + "</div>" +
          '<div class="li-main"><h4>' + esc(c.title) + "</h4><p>" + esc(c.note || "") + " • " + ar(c.items.length) + " ذكر</p></div>" +
          svg("right") + "</div>").join("") +
        '<div class="card"><p class="muted" style="margin:0">قال ﷺ: «مثل الذي يذكر ربه والذي لا يذكر ربه مثل الحي والميت». رواه البخاري.</p></div>' +
        "</div>";
    },
    init(arg) { if (arg) adhkarInit(arg); }
  };

  function adhkarDetail(id) {
    const c = window.ADHKAR.filter((x) => String(x.id) === String(id))[0];
    if (!c) return '<div class="empty">القسم غير موجود</div>';
    const counts = S.get("adhkarCounts", {});
    return head(c.title, "adhkar") +
      '<div class="page-body">' +
      '<p class="muted" style="margin:0 0 10px">' + esc(c.note || "") + "</p>" +
      c.items.map((it, i) => {
        const key = c.id + "_" + i;
        const done = counts[key] || 0;
        const left = it.count > 0 ? Math.max(0, it.count - done) : 0;
        return '<div class="dhikr">' +
          '<div class="txt">' + esc(it.text) + "</div>" +
          '<div class="meta"><span class="src">' + esc(it.source) + "</span>" +
          (it.count > 0
            ? '<button class="cnt' + (left === 0 ? " done" : "") + '" data-c="' + key + '" data-max="' + it.count + '">' + (left === 0 ? "تم ✓" : ar(left)) + "</button>"
            : '<button class="cnt" data-c="' + key + '" data-max="0">+</button>') +
          "</div></div>";
      }).join("") +
      "</div>";
  }

  function adhkarInit(id) {
    const counts = S.get("adhkarCounts", {});
    $$(".dhikr .cnt").forEach((b) => {
      b.onclick = () => {
        const key = b.dataset.c, max = +b.dataset.max;
        counts[key] = (counts[key] || 0) + 1;
        S.set("adhkarCounts", counts);
        if (navigator.vibrate) navigator.vibrate(10);
        if (max > 0) {
          const left = Math.max(0, max - counts[key]);
          b.textContent = left === 0 ? "تم ✓" : ar(left);
          if (left === 0) b.classList.add("done");
        } else { b.textContent = "+" + (counts[key] % 10 === 0 ? " " + ar(counts[key]) : ""); }
      };
    });
  }

  /* ============ الأدعية ============ */
  PAGES.duas = {
    render(arg) {
      if (arg) {
        const c = window.DUAS.find((x) => x.id === arg);
        if (!c) return '<div class="empty">غير موجود</div>';
        return head(c.title, "duas") + '<div class="page-body">' +
          c.items.map((d) =>
            '<div class="card"><h4 style="margin:0 0 6px">' + esc(d.title) + "</h4>" +
            '<div class="dhikr" style="box-shadow:none;border:none;padding:0"><div class="txt">' + esc(d.text) + "</div>" +
            '<div class="meta"><span class="src">' + esc(d.source) + "</span>" +
            '<button class="btn-soft" data-copy="' + esc(d.text).replace(/"/g, "&quot;") + '">نسخ</button></div></div></div>').join("") +
          "</div>";
      }
      return head("الأدعية المأثورة", "home") + '<div class="page-body">' +
        window.DUAS.map((c) =>
          '<div class="list-item" data-go="duas/' + c.id + '">' +
          '<div class="li-num">' + svg("hands") + "</div>" +
          '<div class="li-main"><h4>' + esc(c.title) + "</h4><p>" + ar(c.items.length) + " دعاء</p></div>" +
          svg("right") + "</div>").join("") +
        "</div>";
    },
    init() {
      $$("[data-copy]").forEach((b) => {
        b.onclick = () => {
          const t = b.getAttribute("data-copy");
          if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("تم النسخ"));
          else toast("النسخ غير مدعوم");
        };
      });
    }
  };

  /* ============ الأحاديث ============ */
  PAGES.hadith = {
    render() {
      return head("الأحاديث النبوية", "home") + '<div class="page-body">' +
        window.HADITHS.map((h, i) =>
          '<div class="card"><div class="row between"><b>' + esc(h.title) + '</b><span class="badge">' + ar(i + 1) + "</span></div>" +
          '<div class="dhikr" style="box-shadow:none;border:none;padding:8px 0 0"><div class="txt">' + esc(h.text) + "</div>" +
          '<div class="meta"><span class="src">' + esc(h.source) + "</span>" +
          '<button class="btn-soft" data-copy="' + esc(h.text).replace(/"/g, "&quot;") + '">نسخ</button></div></div></div>').join("") +
        '<p class="muted center">الأحاديث المذكورة في الصحيحين والسنن، ومعها موضعها من كتب السنة.</p>' +
        "</div>";
    },
    init() {
      $$("[data-copy]").forEach((b) => {
        b.onclick = () => {
          const t = b.getAttribute("data-copy");
          if (navigator.clipboard) navigator.clipboard.writeText(t).then(() => toast("تم النسخ"));
        };
      });
    }
  };

  window.TH_PAGES1 = { head: head, qiblaBearing: qiblaBearing };
})();
