/* =========================================================
   حساب مواقيت الصلاة على الجهاز (بدون إنترنت)
   خوارزمية فلكية (PrayTimes): موقع الشمس + زوايا الفجر والعشاء
   ========================================================= */
(function () {
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;
  function sin(d) { return Math.sin(d * D2R); }
  function cos(d) { return Math.cos(d * D2R); }
  function tan(d) { return Math.tan(d * D2R); }
  function arcsin(x) { return R2D * Math.asin(x); }
  function arctan2(y, x) { return R2D * Math.atan2(y, x); }
  function arccot(x) { return R2D * Math.atan(1 / x); }
  function fix(a, b) { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; }
  function fixAngle(a) { return fix(a, 360); }
  function fixHour(a) { return fix(a, 24); }

  function julian(y, m, d) {
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
  }

  function sunPosition(jd) {
    var D = jd - 2451545.0;
    var g = fixAngle(357.529 + 0.98560028 * D);
    var q = fixAngle(280.459 + 0.98564736 * D);
    var L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
    var e = 23.439 - 0.00000036 * D;
    var RA = arctan2(cos(e) * sin(L), cos(L)) / 15;
    var eqt = q / 15 - fixHour(RA);
    var decl = arcsin(sin(e) * sin(L));
    return { decl: decl, eqt: eqt };
  }

  var METHODS = {
    5: { fajr: 19.5, isha: 17.5, name: "الهيئة المصرية العامة للمساحة" },
    4: { fajr: 18.5, isha: 90, name: "أم القرى — مكة" },
    3: { fajr: 18, isha: 17, name: "رابطة العالم الإسلامي" },
    2: { fajr: 15, isha: 15, name: "الجمعية الإسلامية بأمريكا الشمالية" }
  };

  function compute(opts) {
    var lat = opts.lat, lng = opts.lon;
    var tz = opts.tzOffset;
    var m = METHODS[opts.method] || METHODS[5];
    var asrFactor = opts.school === 1 ? 2 : 1;
    var date = opts.date || new Date();
    var jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);

    function sunPosAt(t) { return sunPosition(jd + t / 24); }
    function midDay(t) { var sp = sunPosAt(t); return fixHour(12 - sp.eqt) - lng / 15 + tz; }
    function angleTime(angle, t, ccw) {
      var sp = sunPosAt(t);
      var num = -sin(angle) - sin(sp.decl) * sin(lat);
      var den = cos(sp.decl) * cos(lat);
      var r = num / den;
      if (r > 1) r = 1; if (r < -1) r = -1;
      var h = Math.acos(r) * R2D / 15;
      return midDay(t) + (ccw ? -h : h);
    }
    function asrTime(t, factor) {
      var sp = sunPosAt(t);
      var angle = -arccot(factor + tan(Math.abs(lat - sp.decl)));
      return angleTime(angle, t, false);
    }

    var t = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 15, maghrib: 18, isha: 19 };
    for (var i = 0; i < 3; i++) {
      t.fajr = angleTime(m.fajr, t.fajr / 24, true);
      t.sunrise = angleTime(0.833, t.sunrise / 24, true);
      t.dhuhr = midDay(t.dhuhr / 24) + 1 / 60;
      t.asr = asrTime(t.asr / 24, asrFactor);
      t.maghrib = angleTime(0.833, t.maghrib / 24, false);
      t.isha = (m.isha === 90) ? t.maghrib + 1.5 : angleTime(m.isha, t.isha / 24, false);
    }

    function toMinutes(h) { return isNaN(h) ? null : Math.round(fixHour(h) * 60); }
    return {
      Fajr: toMinutes(t.fajr), Sunrise: toMinutes(t.sunrise), Dhuhr: toMinutes(t.dhuhr),
      Asr: toMinutes(t.asr), Maghrib: toMinutes(t.maghrib), Isha: toMinutes(t.isha),
      source: "local"
    };
  }

  window.PrayerLocal = { compute: compute, METHODS: METHODS };
})();
