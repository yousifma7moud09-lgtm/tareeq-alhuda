/* =========================================================
   صفحات: المساجد، السيرة، الفقه، القصص، الأسماء، الطفل، المكتبة،
   المناسك، التقويم الهجري، الزكاة، الميراث، مشاركة الأجر، الإذاعة،
   رحلتي، الإعدادات
   ========================================================= */
(function () {
  "use strict";
  const { $, $$, ar, esc, svg, S, toast, State, PRAYERS, fmt12, hijriNow } = TH;
  const head = TH_PAGES1.head;

  /* ============ المساجد القريبة ============ */
  PAGES.mosques = {
    render() {
      const c = State.coords;
      return head("المساجد القريبة", "home") +
        '<div class="page-body">' +
        '<div class="card"><b>أقرب المساجد إلى موقعك</b>' +
        '<p class="muted">نبحث في خرائط الشوارع المفتوحة (OpenStreetMap) عن المساجد داخل ٣ كم حول موقعك.</p>' +
        '<button class="btn-primary" id="findMosques">ابحث عن المساجد</button>' +
        (c ? '<p class="muted mt8">موقعك: ' + c.lat.toFixed(3) + ", " + c.lon.toFixed(3) + "</p>" : '<p class="muted mt8">لم يتم تحديد موقعك بعد.</p>') +
        "</div>" +
        '<div id="mosqueList"></div>' +
        (c ? '<a class="card row between" target="_blank" rel="noopener" href="https://www.google.com/maps/search/' +
          encodeURIComponent("مسجد") + "/@" + c.lat + "," + c.lon + ",15z" + '"><b>فتح في خرائط جوجل</b>' + svg("right") + "</a>" : "") +
        "</div>";
    },
    init() {
      const b = $("#findMosques");
      if (b) b.onclick = async () => {
        const list = $("#mosqueList");
        list.innerHTML = '<div class="empty">جارٍ البحث...</div>';
        const c = State.coords;
        if (!c) { list.innerHTML = '<div class="empty">نحتاج موقعك أولًا — افتح «مواقيت الصلاة» واضغط تحديد موقعي.</div>'; return; }
        const q = "[out:json][timeout:25];(node[amenity=place_of_worship][religion=muslim](around:3000," + c.lat + "," + c.lon + ");way[amenity=place_of_worship][religion=muslim](around:3000," + c.lat + "," + c.lon + "););out center 40;";
        try {
          const r = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "Content-Type": "application/x-www-form-urlencoded" } });
          const j = await r.json();
          const els = (j.elements || []).map((e) => {
            const lat = e.lat || (e.center && e.center.lat), lon = e.lon || (e.center && e.center.lon);
            const nm = (e.tags && (e.tags.name || e.tags["name:ar"])) || "مسجد";
            const d = lat ? haversine(c.lat, c.lon, lat, lon) : null;
            return { nm: nm, lat: lat, lon: lon, d: d };
          }).filter((x) => x.lat).sort((a, b) => a.d - b.d);
          if (!els.length) { list.innerHTML = '<div class="empty">لم نجد مساجد مسجّلة قريبة. جرّب خرائط جوجل.</div>'; return; }
          list.innerHTML = els.slice(0, 15).map((m) =>
            '<a class="list-item" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' + m.lat + "," + m.lon + '">' +
            '<div class="li-num">' + svg("mosque") + "</div>" +
            '<div class="li-main"><h4>' + esc(m.nm) + '</h4><p>' + (m.d ? "يبعد " + ar(Math.round(m.d)) + " مترًا" : "") + "</p></div>" +
            svg("right") + "</a>").join("");
        } catch (e) {
          list.innerHTML = '<div class="empty">تعذر البحث الآن (قد تكون الخدمة مشغولة). استخدم خرائط جوجل في الأسفل.</div>';
        }
      };
    }
  };

  function haversine(lat1, lon1, lat2, lon2) {
    const R = 6371000, dLat = (lat2 - lat1) * Math.PI / 180, dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  /* ============ السيرة والهدي ============ */
  PAGES.seerah = {
    render() {
      return head("السيرة والهدي", "home") + '<div class="page-body">' +
        '<div class="card"><b>سيرة النبي ﷺ في محطات</b><p class="muted" style="margin:6px 0 0">من المولد إلى حجة الوداع، محطات مختصرة يعرف بها المسلم هدي نبيه.</p></div>' +
        window.SEERAH.map((s) =>
          '<div class="card"><div class="row between"><b>' + esc(s.t) + '</b><span class="badge">' + esc(s.d) + "</span></div>" +
          '<p style="margin:8px 0 0">' + esc(s.x) + "</p></div>").join("") +
        '<div class="card"><b>من أخلاقه ﷺ</b><p style="margin:8px 0 0">كان ﷺ أحسن الناس خلقًا، أشدهم حياءً، وأكثرهم تواضعًا، يبدأ من لقيه بالسلام، ويجيب دعوة من دعاه ولو كان فقيرًا، ويقف لحاجة الناس، ويضحك مما يضحكون منه، ولا يغضب لنفسه وإنما يغضب لله.</p></div>' +
        "</div>";
    }
  };

  /* ============ الفقه الميسر ============ */
  PAGES.fiqh = {
    render() {
      return head("الفقه الميسر", "home") + '<div class="page-body">' +
        window.FIQH.map((g) =>
          '<div class="section-head"><h2>' + esc(g.t) + "</h2></div>" +
          g.items.map((it) =>
            '<details class="accordion"><summary>' + esc(it[0]) + "<span>" + svg("right") + "</span></summary><div>" + esc(it[1]) + "</div></details>").join("")
        ).join("") +
        '<p class="muted center mt16">هذا عرض ميسّر لأهم المسائل، وعند النوازل يُرجع إلى أهل العلم والفتوى في بلدك.</p>' +
        "</div>";
    }
  };

  /* ============ قصص الأنبياء والصحابة ============ */
  PAGES.stories = {
    render(arg) {
      const tab = arg || "prophets";
      const data = tab === "prophets" ? window.PROPHETS : window.COMPANIONS;
      return head("قصص الأنبياء والصحابة", "home") +
        '<div class="tabs">' +
        '<button class="tab' + (tab === "prophets" ? " active" : "") + '" data-go="stories/prophets">الأنبياء</button>' +
        '<button class="tab' + (tab === "sahaba" ? " active" : "") + '" data-go="stories/sahaba">الصحابة</button>' +
        "</div>" +
        '<div class="page-body">' +
        data.map((s) =>
          '<details class="accordion"><summary>' + esc(s.n) + "<span>" + svg("right") + "</span></summary><div>" + esc(s.x) + "</div></details>").join("") +
        "</div>";
    }
  };

  /* ============ أسماء الله الحسنى ============ */
  PAGES.names = {
    render() {
      return head("أسماء الله الحسنى", "home") + '<div class="page-body">' +
        '<p class="muted" style="margin:0 0 10px">قال ﷺ: «إن لله تسعة وتسعين اسمًا، من أحصاها دخل الجنة». متفق عليه. اضغط على أي اسم لمعناه.</p>' +
        '<div class="names-grid">' +
        window.NAMES99.map((n, i) =>
          '<button class="name-card" data-i="' + i + '"><b>' + esc(n[0]) + "</b><span>" + ar(i + 1) + "</span></button>").join("") +
        "</div></div>";
    },
    init() {
      $$(".name-card").forEach((b) => {
        b.onclick = () => {
          const n = window.NAMES99[+b.dataset.i];
          const d = document.createElement("div");
          d.className = "modal-bg";
          d.innerHTML = '<div class="modal"><h3>' + esc(n[0]) + "</h3><p style=\"margin:0\">" + esc(n[1]) + '</p><button class="btn-primary mt16" id="mClose">إغلاق</button></div>';
          document.body.appendChild(d);
          d.onclick = (e) => { if (e.target === d || e.target.id === "mClose") d.remove(); };
        };
      });
    }
  };

  /* ============ الطفل المسلم ============ */
  PAGES.kids = {
    render() {
      return head("الطفل المسلم", "home") + '<div class="page-body">' +
        '<div class="section-head"><h2>حكايات للأطفال</h2></div>' +
        window.KIDS.stories.map((s) =>
          '<details class="accordion"><summary>' + esc(s.n) + "<span>" + svg("right") + "</span></summary><div>" + esc(s.x) + "</div></details>").join("") +
        '<div class="section-head"><h2>أدعية يحفظها الصغير</h2></div>' +
        window.KIDS.duas.map((d) =>
          '<div class="card"><b>' + esc(d.t) + '</b><div class="txt" style="margin-top:6px;font-family:Amiri Quran,serif;font-size:18px">' + esc(d.d) + "</div></div>").join("") +
        '<div class="section-head"><h2>اختبر معلوماتك</h2></div>' +
        '<div id="quizBox"></div>' +
        "</div>";
    },
    init() {
      let i = 0, score = 0;
      const box = $("#quizBox");
      const draw = () => {
        if (i >= window.KIDS.quiz.length) {
          box.innerHTML = '<div class="card center"><b>نتيجتك: ' + ar(score) + " من " + ar(window.KIDS.quiz.length) + "</b>" +
            '<p class="muted">ما شاء الله! أعد المحاولة لتتعلم أكثر.</p><button class="btn-primary" id="qAgain">من جديد</button></div>';
          $("#qAgain").onclick = () => { i = 0; score = 0; draw(); };
          return;
        }
        const q = window.KIDS.quiz[i];
        box.innerHTML = '<div class="card"><b>' + esc(q.q) + "</b>" +
          q.a.map((a, k) => '<button class="btn-soft mt8" style="display:block;width:100%;text-align:right" data-k="' + k + '">' + esc(a) + "</button>").join("") +
          "</div>";
        $$("[data-k]", box).forEach((b) => {
          b.onclick = () => {
            if (+b.dataset.k === q.c) { score++; toast("إجابة صحيحة ✓"); }
            else toast("الإجابة الصحيحة: " + q.a[q.c]);
            i++; draw();
          };
        });
      };
      if (box) draw();
    }
  };

  /* ============ المكتبة الإسلامية ============ */
  PAGES.library = {
    render() {
      return head("المكتبة الإسلامية", "home") + '<div class="page-body">' +
        window.LIBRARY.map((b) =>
          '<div class="card"><div class="row between"><b>' + esc(b.t) + '</b><span class="badge">' + esc(b.tag) + "</span></div>" +
          '<p class="muted" style="margin:6px 0 0">' + esc(b.x) + "</p></div>").join("") +
        "</div>";
    }
  };

  /* ============ مناسك الحج ============ */
  PAGES.hajj = {
    render() {
      return head("مناسك الحج", "home") + '<div class="page-body">' +
        '<div class="card"><b>الحج والعمرة خطوة بخطوة</b><p class="muted" style="margin:6px 0 0">ترتيب المناسك كما ورد في السنة، مع تنبيه أن التفاصيل تختلف بحسب نوع النسك (إفراد، تمتع، قران).</p></div>' +
        window.HAJJ.map((h) =>
          '<div class="card"><b>' + esc(h.t) + '</b><p style="margin:8px 0 0">' + esc(h.x) + "</p></div>").join("") +
        "</div>";
    }
  };

  /* ============ التقويم الهجري ============ */
  let calOffset = 0;

  PAGES.hijri = {
    render() {
      const today = new Date();
      const base = new Date(today.getTime() + calOffset * 0);
      const hp = TH.hijriParts(base);
      // ابدأ من أول الشهر الهجري الحالي + الإزاحة
      let start = new Date(base.getTime() - (hp.day - 1) * 86400000);
      let month = hp.month, year = hp.year;
      if (calOffset !== 0) {
        let d = new Date(base.getTime() - (hp.day - 1) * 86400000);
        const dir = calOffset > 0 ? 1 : -1;
        for (let k = 0; k < Math.abs(calOffset); k++) {
          if (dir > 0) { d = new Date(d.getTime() + monthLength(d) * 86400000); }
          else { d = new Date(d.getTime() - 1 * 86400000); d = new Date(d.getTime() - (TH.hijriParts(d).day - 1) * 86400000); }
        }
        start = d;
        const p = TH.hijriParts(start);
        month = p.month; year = p.year;
      }
      const len = monthLength(start);
      const startWd = start.getDay(); // 0=Sun
      // ترتيب الأيام: السبت أولًا (شائع في التقويم العربي)
      const offset = (startWd + 1) % 7;
      const cells = [];
      for (let i = 0; i < offset; i++) cells.push('<div class="cal-cell other"></div>');
      const todayH = TH.hijriParts(new Date());
      for (let d = 1; d <= len; d++) {
        const isToday = calOffset === 0 && d === todayH.day;
        cells.push('<div class="cal-cell' + (isToday ? " today" : "") + '">' + ar(d) + "</div>");
      }
      const weekdays = ["س", "ح", "ن", "ث", "ر", "خ", "ج"];
      return head("التقويم الهجري", "home") + '<div class="page-body">' +
        '<div class="card center"><b style="font-size:18px">' + TH.HIJRI_MONTHS[month - 1] + " " + ar(year) + " هـ</b>" +
        '<div class="muted">' + esc(new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())) + " — " + hijriNow() + "</div>" +
        '<div class="row" style="justify-content:center;gap:12px;margin-top:10px">' +
        '<button class="btn-ghost" id="calPrev">الشهر السابق</button>' +
        '<button class="btn-ghost" id="calNext">الشهر التالي</button></div></div>' +
        '<div class="card"><div class="cal-grid">' +
        weekdays.map((w) => '<div class="cal-cell head">' + w + "</div>").join("") + cells.join("") +
        "</div></div>" +
        '<div class="card"><b>محوّل التاريخ</b>' +
        '<div class="field mt8"><label>تاريخ ميلادي</label><input type="date" id="gDate" /></div>' +
        '<button class="btn-primary" id="convBtn">حوّل إلى هجري</button>' +
        '<div id="convOut" class="result-box" style="display:none"></div></div>' +
        "</div>";
    },
    init() {
      const p = $("#calPrev"), n = $("#calNext");
      if (p) p.onclick = () => { calOffset--; TH.render("hijri", ""); };
      if (n) n.onclick = () => { calOffset++; TH.render("hijri", ""); };
      const b = $("#convBtn");
      if (b) b.onclick = () => {
        const v = $("#gDate").value;
        if (!v) return;
        const d = new Date(v + "T12:00:00");
        const h = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
        const out = $("#convOut");
        out.style.display = "block";
        out.innerHTML = "التاريخ الهجري: <b>" + esc(h) + " هـ</b>";
      };
    }
  };

  function monthLength(startDate) {
    const p = TH.hijriParts(startDate);
    for (let d = 29; d <= 31; d++) {
      const nd = new Date(startDate.getTime() + d * 86400000);
      if (TH.hijriParts(nd).month !== p.month) return d;
    }
    return 30;
  }

  /* ============ حاسبة الزكاة ============ */
  PAGES.zakat = {
    render() {
      const v = S.get("zakat", { cash: "", bank: "", gold: "", goldPrice: "", silver: "", silverPrice: "", invest: "", owe: "", debts: "" });
      const f = (k, label, hint) => '<div class="field"><label>' + label + (hint ? " <span class=\"muted\">(" + hint + ")</span>" : "") +
        '</label><input type="number" inputmode="decimal" data-z="' + k + '" value="' + esc(v[k] || "") + '" placeholder="0" /></div>';
      return head("حاسبة الزكاة", "home") + '<div class="page-body">' +
        '<div class="card"><b>أدخل أموالك</b>' +
        f("cash", "نقود في اليد", "جنيه") + f("bank", "أرصدة في البنوك", "جنيه") +
        f("gold", "الذهب", "جرام") + f("goldPrice", "سعر جرام الذهب", "جنيه") +
        f("silver", "الفضة", "جرام") + f("silverPrice", "سعر جرام الفضة", "جنيه") +
        f("invest", "أسهم وأصول للتجارة", "جنيه") + f("owe", "أموال لك عند الناس", "جنيه") +
        f("debts", "ديون عليك", "جنيه") +
        '<button class="btn-primary mt8" id="zCalc">احسب الزكاة</button>' +
        '<div id="zOut" class="result-box" style="display:none"></div>' +
        "</div>" +
        '<div class="card"><b>كيف تُحسب؟</b><p class="muted" style="margin:6px 0 0">الزكاة ربع العشر (٢.٥٪) من المال الذي بلغ النصاب وحال عليه الحول. نصاب الذهب ٨٥ جرامًا، ونصاب الفضة ٥٩٥ جرامًا. والحساب هنا تقديري، ويُرجى مراجعة أهل العلم في حالتك.</p></div>' +
        "</div>";
    },
    init() {
      $$("[data-z]").forEach((i) => {
        i.oninput = () => {
          const v = S.get("zakat", {});
          v[i.dataset.z] = i.value;
          S.set("zakat", v);
        };
      });
      const b = $("#zCalc");
      if (b) b.onclick = () => {
        const v = S.get("zakat", {});
        const n = (k) => parseFloat(v[k] || 0) || 0;
        const goldVal = n("gold") * n("goldPrice");
        const silverVal = n("silver") * n("silverPrice");
        const total = n("cash") + n("bank") + goldVal + silverVal + n("invest") + n("owe") - n("debts");
        const nisabGold = 85 * n("goldPrice");
        const nisabSilver = 595 * n("silverPrice");
        const candidates = [nisabGold, nisabSilver].filter((x) => x > 0);
        const nisab = candidates.length ? Math.min.apply(null, candidates) : 0;
        const out = $("#zOut");
        out.style.display = "block";
        if (total <= 0) { out.innerHTML = "أدخل قيمًا صحيحة أولًا."; return; }
        if (!nisab) { out.innerHTML = "أدخل سعر جرام الذهب أو الفضة لحساب النصاب."; return; }
        const due = total >= nisab ? total * 0.025 : 0;
        out.innerHTML = "إجمالي المال الزكوي: <b>" + ar(Math.round(total).toLocaleString("en-US")) + " جنيه</b><br>" +
          "النصاب: <b>" + ar(Math.round(nisab).toLocaleString("en-US")) + " جنيه</b><br>" +
          (due > 0 ? "الزكاة الواجبة: <b>" + ar(Math.round(due).toLocaleString("en-US")) + " جنيه</b>" : "لم يبلغ مالك النصاب، فلا زكاة فيه.") +
          '<div class="muted mt8">الحساب تقديري، ولا يشمل عروض التجارة بتفصيلها ولا الزروع والأنعام.</div>';
      };
    }
  };

  /* ============ حاسبة الميراث ============ */
  PAGES.inheritance = {
    render() {
      return head("حاسبة الميراث", "home") + '<div class="page-body">' +
        '<div class="card"><b>بيانات التركة</b>' +
        '<div class="field"><label>قيمة التركة (جنيه)</label><input type="number" id="iEstate" placeholder="0" /></div>' +
        '<div class="field"><label>الزوج</label><select id="iHusband"><option value="0">لا يوجد</option><option value="1">يوجد</option></select></div>' +
        '<div class="field"><label>عدد الزوجات</label><input type="number" id="iWives" value="0" min="0" max="4" /></div>' +
        '<div class="field"><label>الأب</label><select id="iFather"><option value="0">لا يوجد</option><option value="1">يوجد</option></select></div>' +
        '<div class="field"><label>الأم</label><select id="iMother"><option value="0">لا يوجد</option><option value="1">يوجد</option></select></div>' +
        '<div class="field"><label>عدد الأبناء (ذكور)</label><input type="number" id="iSons" value="0" min="0" /></div>' +
        '<div class="field"><label>عدد البنات</label><input type="number" id="iDaughters" value="0" min="0" /></div>' +
        '<button class="btn-primary" id="iCalc">احسب الأنصبة</button>' +
        '<div id="iOut" class="result-box" style="display:none"></div>' +
        "</div>" +
        '<div class="card"><b>تنبيه</b><p class="muted" style="margin:6px 0 0">هذه الحاسبة تقديرية للحالات البسيطة (زوج/زوجة، أب، أم، أبناء وبنات)، وتحتاج مراجعة عالم موثوق، خصوصًا مع وجود إخوة أو وصية أو ديون أو أصول غير نقدية.</p></div>' +
        "</div>";
    },
    init() {
      const b = $("#iCalc");
      if (b) b.onclick = () => {
        const estate = parseFloat($("#iEstate").value || 0) || 0;
        const husband = +$("#iHusband").value, wives = +$("#iWives").value || 0;
        const father = +$("#iFather").value, mother = +$("#iMother").value;
        const sons = +$("#iSons").value || 0, daughters = +$("#iDaughters").value || 0;
        const out = $("#iOut");
        out.style.display = "block";
        if (estate <= 0) { out.innerHTML = "أدخل قيمة التركة."; return; }
        const hasChild = sons + daughters > 0;
        const shares = {};
        if (husband) shares["الزوج"] = hasChild ? 1 / 4 : 1 / 2;
        if (wives > 0) shares["الزوجات"] = hasChild ? 1 / 8 : 1 / 4;
        if (mother) shares["الأم"] = hasChild ? 1 / 6 : 1 / 3;
        if (father && hasChild) shares["الأب"] = 1 / 6;
        let fixedSum = Object.values(shares).reduce((a, b) => a + b, 0);
        if (!sons && daughters > 0) {
          const dShare = daughters === 1 ? 1 / 2 : 2 / 3;
          shares["البنات"] = dShare;
          fixedSum += dShare;
        }
        let rest = 1 - fixedSum;
        if (rest < 0) { // عول
          const f = fixedSum;
          Object.keys(shares).forEach((k) => { shares[k] = shares[k] / f; });
          rest = 0;
        }
        if (rest > 0.0001) {
          if (sons > 0) {
            const parts = sons * 2 + daughters;
            const per = rest / parts;
            shares["الأبناء"] = (shares["الأبناء"] || 0) + per * 2 * sons;
            if (daughters > 0) shares["البنات"] = (shares["البنات"] || 0) + per * daughters;
          } else if (father) {
            shares["الأب"] = (shares["الأب"] || 0) + rest;
          } else if (daughters > 0) {
            shares["البنات"] = (shares["البنات"] || 0) + rest;
          } else {
            const others = Object.keys(shares).filter((k) => k !== "الزوج" && k !== "الزوجات");
            const sum = others.reduce((a, k) => a + shares[k], 0);
            if (sum > 0) others.forEach((k) => { shares[k] += rest * (shares[k] / sum); });
          }
        }
        out.innerHTML = Object.keys(shares).map((k) =>
          "<div class=\"row between\"><span>" + k + "</span><b>" + ar((shares[k] * 100).toFixed(1)) + "٪ — " +
          ar(Math.round(shares[k] * estate).toLocaleString("en-US")) + " جنيه</b></div>").join("") +
          '<div class="muted mt8">النسب تقديرية وفق الحالات البسيطة، وتُعرض للتعلّم لا للفتوى.</div>';
      };
    }
  };

  /* ============ مشاركة الأجر ============ */
  PAGES.share = {
    render() {
      const url = location.origin + location.pathname;
      return head("مشاركة الأجر", "home") + '<div class="page-body">' +
        '<div class="card center">' +
        '<div class="share-orn">' + svg("gift") + "</div>" +
        "<h3 style=\"margin:8px 0 4px\">" + esc(APP.name) + "</h3>" +
        '<p class="muted" style="margin:0">' + esc(APP.tagline) + "</p>" +
        (APP.dedication.length ? '<div class="ded-banner" style="margin-top:12px;justify-content:center">' + svg("heart") + "<span>" + esc(APP.dedication[0]) + "</span></div>" : "") +
        "</div>" +
        '<div class="card"><b>شارك التطبيق</b>' +
        '<p class="muted">من دلّ على خير فله مثل أجر فاعله. شارك الرابط مع أهلك وأصدقائك.</p>' +
        '<div class="row mt8"><button class="btn-primary" id="shBtn">مشاركة</button>' +
        '<button class="btn-ghost" id="cpBtn">نسخ الرابط</button></div>' +
        '<div class="field mt12"><label>الرابط</label><input readonly value="' + esc(url) + '" /></div>' +
        "</div>" +
        '<div class="card"><b>أعمال تجري بعد الموت</b><p style="margin:8px 0 0">قال ﷺ: «إذا مات ابن آدم انقطع عمله إلا من ثلاث: صدقة جارية، أو علم ينتفع به، أو ولد صالح يدعو له». رواه مسلم. وهذا التطبيق صدقة جارية يُنتفع بها بإذن الله.</p></div>' +
        "</div>";
    },
    init() {
      const url = location.origin + location.pathname;
      const s = $("#shBtn");
      if (s) s.onclick = async () => {
        const data = { title: APP.name, text: APP.name + " — " + APP.tagline, url: url };
        if (navigator.share) { try { await navigator.share(data); } catch (e) {} }
        else if (navigator.clipboard) { navigator.clipboard.writeText(url); toast("تم نسخ الرابط"); }
      };
      const c = $("#cpBtn");
      if (c) c.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("تم نسخ الرابط"));
        else toast("النسخ غير مدعوم على هذا المتصفح");
      };
    }
  };

  /* ============ إذاعة القرآن ============ */
  PAGES.radio = {
    render() {
      return head("إذاعة القرآن", "home") + '<div class="page-body">' +
        '<div class="player"><button id="rPlay">' + svg("play") + '</button><div class="pinfo"><b id="rName">اختر إذاعة</b><span id="rDesc">بث مباشر — محتاج إنترنت</span></div></div>' +
        '<div class="card" style="margin-top:10px"><p class="muted" style="margin:0;line-height:1.9">الإذاعة بث مباشر من الإنترنت، فمحتاجة اتصال شغّال. مفيش تحميل للإذاعة — لو عايز تسمع أوفلاين، حمّل السورة من صفحة المصحف بزرار «تحميل» وهتشتغل من غير نت.</p></div>' +
        '<div class="mt12">' +
        window.RADIO.map((r, i) =>
          '<div class="list-item" data-st="' + i + '"><div class="li-num">' + svg("radio") + "</div>" +
          '<div class="li-main"><h4>' + esc(r.t) + "</h4><p>" + esc(r.d) + "</p></div>" + svg("play") + "</div>").join("") +
        "</div>" +
        '<p class="muted center mt12">إذا لم يعمل بث معيّن فجرّب غيره؛ بعض الإذاعات تحجب البث خارج بلدها.</p>' +
        "</div>";
    },
    init() {
      let cur = null;
      const btn = $("#rPlay");
      const setUI = (playing) => { if (btn) btn.innerHTML = playing ? svg("pause") : svg("play"); };
      $$("[data-st]").forEach((row) => {
        row.onclick = () => {
          const st = window.RADIO[+row.dataset.st];
          if (!navigator.onLine) {
            toast("الإذاعة بث مباشر ومحتاجة إنترنت — اتصل بالنت الأول");
            if ($("#rDesc")) $("#rDesc").textContent = "مفيش اتصال بالإنترنت";
            return;
          }
          TH.stopRadio();
          const a = new Audio(st.u);
          TH.setRadio(a);
          cur = st;
          $("#rName").textContent = st.t;
          $("#rDesc").textContent = "بيحمّل البث…";
          const fail = () => {
            setUI(false);
            $("#rDesc").textContent = "البث مش شغال — جرّب إذاعة تانية أو اتأكد من النت";
            toast("تعذر تشغيل البث — محتاج إنترنت");
          };
          a.play().then(() => { setUI(true); $("#rDesc").textContent = st.d + " — بث مباشر"; }).catch(fail);
          a.onerror = fail;
          a.onstalled = () => { if ($("#rDesc")) $("#rDesc").textContent = "البث بطيء — بيحاول يكمل…"; };
        };
      });
      if (btn) btn.onclick = () => {
        const a = TH.getRadio();
        if (!a) { toast("اختر إذاعة أولًا"); return; }
        if (a.paused) { a.play(); setUI(true); } else { a.pause(); setUI(false); }
      };
    }
  };

  /* ============ رحلتي الإيمانية ============ */
  PAGES.journey = {
    render() {
      const st = TH.journeyStats();
      const j = st.j;
      const week = S.get("week", { days: [] });
      return head("رحلتي الإيمانية", "home") + '<div class="page-body">' +
        '<div class="card"><div class="row between"><b>تقدّم اليوم</b><span class="badge">' + ar(st.pct) + "٪</span></div>" +
        '<div class="progress"><i style="width:' + st.pct + '%"></i></div>' +
        '<p class="muted mt8">' + esc(new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long" }).format(new Date())) + "</p></div>" +
        '<div class="card"><b>الصلوات الخمس</b>' +
        PRAYERS.filter((p) => p.key !== "Sunrise").map((p) => {
          const done = j.prayers.indexOf(p.key) > -1;
          return '<div class="row between mt8"><span>' + p.label + '</span><button class="btn-soft" data-p="' + p.key + '">' + (done ? "أدّيتها ✓" : "تسجيل") + "</button></div>";
        }).join("") + "</div>" +
        '<div class="card"><b>ورد القرآن</b><div class="row between mt8"><span>صفحات قرأتها اليوم</span>' +
        '<span class="row"><button class="btn-ghost" id="pMinus">−</button><b style="margin:0 8px">' + ar(j.pages) + '</b><button class="btn-ghost" id="pPlus">+</button></span></div></div>' +
        '<div class="card"><b>الذكر</b><div class="row between mt8"><span>عدد التسبيحات اليوم</span><b>' + ar(j.dhikr || 0) + '</b></div>' +
        '<p class="muted" style="margin:8px 0 0">اذهب إلى المسبحة لتزيد رصيدك.</p></div>' +
        '<div class="card"><b>أيام متتابعة</b><p class="muted" style="margin:6px 0 0">' + ar(week.days.length) + " يوم مسجّل في رحلتك. الاستمرار أحب إلى الله من الكثرة المنقطعة.</p></div>" +
        "</div>";
    },
    init() {
      const st = TH.journeyStats();
      const j = st.j;
      $$("[data-p]").forEach((b) => {
        b.onclick = () => {
          const k = b.dataset.p;
          const i = j.prayers.indexOf(k);
          if (i > -1) j.prayers.splice(i, 1); else j.prayers.push(k);
          S.set("journey", j);
          const w = S.get("week", { days: [] });
          const td = new Date().toDateString();
          if (w.days.indexOf(td) === -1) { w.days.push(td); S.set("week", w); }
          TH.render("journey", "");
        };
      });
      const pm = $("#pMinus"), pp = $("#pPlus");
      if (pm) pm.onclick = () => { j.pages = Math.max(0, j.pages - 1); S.set("journey", j); TH.render("journey", ""); };
      if (pp) pp.onclick = () => { j.pages = j.pages + 1; S.set("journey", j); TH.render("journey", ""); };
    }
  };

  /* ============ الإعدادات ============ */
  PAGES.settings = {
    render() {
      return head("الإعدادات", "home") + '<div class="page-body">' +
        '<div class="card"><b>المظهر</b>' +
        '<div class="row between mt8"><span>الوضع الليلي</span><button class="btn-soft" id="setTheme">' + (State.theme === "dark" ? "تشغيل النهاري" : "تشغيل الليلي") + "</button></div>" +
        '<div class="row between mt8"><span>حجم خط القرآن</span><span class="row"><button class="btn-ghost" id="fsMinus">−</button><b style="margin:0 8px">' + ar(State.quranFont || 25) + '</b><button class="btn-ghost" id="fsPlus">+</button></span></div>' +
        "</div>" +
        '<div class="card"><b>المواقيت</b>' +
        '<div class="field mt8"><label>طريقة الحساب</label><select id="setMethod">' +
        [[5, "الهيئة المصرية العامة للمساحة"], [4, "أم القرى — مكة"], [3, "رابطة العالم الإسلامي"], [2, "الجمعية الإسلامية بأمريكا الشمالية"]]
          .map((m) => '<option value="' + m[0] + '"' + (APP.prayer.method === m[0] ? " selected" : "") + ">" + m[1] + "</option>").join("") +
        "</select></div>" +
        '<button class="btn-soft" id="saveMethod">حفظ وإعادة الحساب</button>' +
        "</div>" +
        '<div class="card"><b>الأذان والتنبيهات</b>' +
        '<div class="seg mt8" id="adhanSeg">' +
          [["full", "أذان كامل"], ["notify", "تنبيه بس"], ["off", "مقفول"]].map((m) =>
            '<button class="seg-btn' + (TH.adhanMode() === m[0] ? " on" : "") + '" data-adhan="' + m[0] + '">' + m[1] + "</button>").join("") +
        "</div>" +
        '<button class="btn-soft mt8" id="notifBtn" style="width:100%">' +
          (window.Notification && Notification.permission === "granted" ? "تنبيهات المتصفح مفعّلة ✓" : "تفعيل تنبيهات المتصفح") + "</button>" +
        '<p class="muted" style="margin:10px 0 0;line-height:1.9">الصوت والتنبيه يشتغلوا والتطبيق مفتوح (في المتصفح أو مثبت على الشاشة الرئيسية). لو التطبيق مقفول تمامًا، المتصفح بيمنع تشغيل الصوت وإرسال التنبيه — دي قيود المتصفح نفسه. لو مش عايز صوت، اختار «تنبيه بس».</p>' +
        "</div>" +
        '<div class="card"><b>الإشعارات</b>' +
        (TH.pushReady()
          ? '<p class="muted" style="margin:8px 0">فعّل الإشعارات عشان يوصلك الأذان في معاد كل صلاة وتذكير بالورد اليومي — حتى والتطبيق مقفول.</p>' +
            '<button class="btn-soft" id="pushBtn" style="width:100%">' +
              (TH.notifPermission() === "granted" ? "الإشعارات مفعّلة ✓" : "تفعيل الإشعارات") + "</button>"
          : '<p class="muted" style="margin:8px 0;line-height:1.9">الإشعارات لسه مش مربوطة بخدمة الإرسال. لحد ما تتربط، التطبيق بيوريك تنبيه الأذان وتذكير الورد وهو مفتوح بس.</p>') +
        '<div class="field mt8"><label>مدينتك (لمعاد الأذان)</label><select id="pushCity">' +
          APP.push.cities.map((c) => '<option value="' + c.id + '"' + (TH.pushCityId() === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>").join("") +
        "</select></div>" +
        '<div class="row between mt8"><span>تذكير الورد اليومي</span><button class="btn-soft" id="remToggle">' + (TH.reminderOn() ? "مفعّل" : "مقفول") + "</button></div>" +
        '<div class="field mt8"><label>ميعاد التذكير</label><input id="remTime" type="time" value="' + esc(TH.reminderTime()) + '" /></div>' +
        '<p class="muted" style="margin:8px 0 0;line-height:1.9">التنبيه جوّه التطبيق بيشتغل والتطبيق مفتوح. الإشعارات الحقيقية (والتطبيق مقفول) محتاجة إذن الإشعارات من المتصفح.</p>' +
        "</div>" +
        '<div class="card"><b>تثبيت التطبيق</b>' +
        '<p class="muted" style="margin:8px 0">ثبّت «' + esc(APP.name) + '» على شاشتك الرئيسية وافتحه كتطبيق مستقل بدون شريط المتصفح.</p>' +
        '<button class="btn-primary" id="installBtn" style="width:100%">ثبّت التطبيق</button>' +
        '<p class="muted" id="installHint" style="margin:8px 0 0"></p>' +
        "</div>" +
        '<div class="card"><b>عن التطبيق</b>' +
        '<p style="margin:8px 0 0">' + esc(APP.name) + " — " + esc(APP.tagline) + "</p>" +
        (APP.dedication.length ? '<p class="muted" style="margin:6px 0 0">' + esc(APP.dedication[0]) + "</p>" : "") +
        '<p class="muted" style="margin:6px 0 0">الإصدار ' + esc(APP.version) + " • النص القرآني بالرسم العثماني من مصدر موثق، والأذكار والأحاديث مع بيان مصدرها.</p>" +
        "</div>" +
        '<div class="card"><b>البيانات</b><p class="muted">كل بياناتك (الأذكار، الختمة، التسبيح، رحلتك) محفوظة على جهازك فقط.</p>' +
        '<button class="btn-ghost" id="clearAll">مسح بياناتي من الجهاز</button></div>' +
        "</div>";
    },
    init() {
      const t = $("#setTheme"); if (t) t.onclick = () => { TH.toggleTheme(); TH.render("settings", ""); };
      const fm = $("#fsMinus"), fp = $("#fsPlus");
      if (fm) fm.onclick = () => { State.quranFont = Math.max(18, (State.quranFont || 25) - 2); S.set("quranFont", State.quranFont); TH.render("settings", ""); };
      if (fp) fp.onclick = () => { State.quranFont = Math.min(40, (State.quranFont || 25) + 2); S.set("quranFont", State.quranFont); TH.render("settings", ""); };
      const sm = $("#saveMethod");
      if (sm) sm.onclick = async () => {
        APP.prayer.method = +$("#setMethod").value;
        S.set("method", APP.prayer.method);
        await TH.fetchTimings();
        toast("تم تحديث طريقة الحساب");
      };
      document.querySelectorAll("[data-adhan]").forEach((b) => {
        b.onclick = () => {
          TH.setAdhanMode(b.dataset.adhan);
          if (b.dataset.adhan === "off") TH.stopAdhan();
          TH.render("settings", "");
        };
      });
      const nb = $("#notifBtn");
      if (nb) nb.onclick = async () => {
        if (!window.Notification) { toast("المتصفح ده مش بيدعم التنبيهات"); return; }
        try {
          const r = await Notification.requestPermission();
          if (r === "granted") { toast("تم تفعيل التنبيهات"); TH.render("settings", ""); }
          else toast("التنبيهات مرفوضة — فعّلها من إعدادات المتصفح");
        } catch (e) { toast("تعذر تفعيل التنبيهات"); }
      };
      const pb = $("#pushBtn");
      if (pb) pb.onclick = async () => {
        const r = await TH.enablePush();
        if (r === "granted") { toast("تم تفعيل الإشعارات"); TH.render("settings", ""); }
        else if (r === "denied") toast("المتصفح رفض الإشعارات — فعّلها من إعدادات الموقع");
        else if (r === "disabled") toast("خدمة الإشعارات لسه مش مربوطة");
      };
      const pc = $("#pushCity");
      if (pc) pc.onchange = () => { TH.setPushCity(pc.value); toast("تم حفظ مدينتك"); };
      const rt = $("#remToggle");
      if (rt) rt.onclick = () => {
        TH.S.set("reminderOn", !TH.reminderOn());
        TH.syncPushTags();
        TH.render("settings", "");
      };
      const rtm = $("#remTime");
      if (rtm) rtm.onchange = () => { TH.S.set("reminderTime", rtm.value || "20:00"); TH.syncPushTags(); toast("تم حفظ الميعاد"); };
      const ib = $("#installBtn"), ih = $("#installHint");
      if (ib) ib.onclick = async () => {
        if (TH.isStandalone()) { toast("التطبيق مثبت بالفعل"); return; }
        const ok = await TH.promptInstall();
        if (!ok && ih) {
          ih.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent)
            ? "من سفاري: اضغط زرار المشاركة ⤴ ثم «إضافة إلى الشاشة الرئيسية»."
            : "من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».";
        }
      };
      const ca = $("#clearAll");
      if (ca) ca.onclick = () => {
        if (confirm("سيتم مسح بياناتك المحفوظة على هذا الجهاز. متابعة؟")) {
          Object.keys(localStorage).filter((k) => k.indexOf("th_") === 0).forEach((k) => localStorage.removeItem(k));
          toast("تم المسح"); setTimeout(() => location.reload(), 700);
        }
      };
    }
  };
})();
