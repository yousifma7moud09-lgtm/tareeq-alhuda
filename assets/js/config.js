/* =========================================================
   إعدادات التطبيق — الاسم والهوية والإهداء في هذا الملف فقط
   لتغيير اسم التطبيق أو الإهداء: عدّل القيم أدناه ولا شيء غيرها.
   ========================================================= */
window.APP = {
  // الاسم الظاهر للناس (عنوان الصفحة، الهيدر، شاشة البداية، مانيفست PWA)
  name: "طريق الهدى",

  // الاسم الداخلي للمشروع (لا يظهر للمستخدم)
  internalName: "طريق الهدى",

  // الوصف القصير تحت الاسم
  tagline: "رفيقك في طريق الطمأنينة",

  // سطر الإهداء (يظهر تحت الاسم في شاشة البداية وأعلى الرئيسية)
  dedication: ["صدقة جارية على روح الحاج مصطفى ندا أبو معاذ"],

  // هل الإهداء ظاهر في أعلى الرئيسية؟
  showDedication: true,

  version: "1.0.0",

  // إعدادات المواقيت الافتراضية
  prayer: {
    method: 5,          // 5 = الهيئة المصرية العامة للمساحة
    school: 0,          // 0 = شافعي (ظل 1)، 1 = حنفي (ظل 2)
    fajrAngle: 19.5,
    ishaAngle: 17.5,
    country: "Egypt",
    city: "القاهرة"
  },

  // الأذان: ملف صوتي من مصدر عام موثوق
  adhan: {
    url: "https://www.islamcan.com/audio/adhan/azan1.mp3"
  },

  // الإشعارات (Web Push) — بعد إنشاء حساب OneSignal نحط الـApp ID هنا
  push: {
    appId: "",                    // فاضي = الإشعارات مقفولة وبيظهر تنويه في الإعدادات
    workerPath: "OneSignalSDKWorker.js",
    // المدن المتاحة لاختيار المستخدم (الأذان بيتبعت لكل مدينة على حدة)
    cities: [
      { id: "cairo",   name: "القاهرة",        lat: 30.0444, lon: 31.2357 },
      { id: "alex",    name: "الإسكندرية",     lat: 31.2001, lon: 29.9187 },
      { id: "giza",    name: "الجيزة",         lat: 30.0131, lon: 31.2089 },
      { id: "mansoura",name: "المنصورة",       lat: 31.0409, lon: 31.3785 },
      { id: "tanta",   name: "طنطا",           lat: 30.7865, lon: 31.0004 },
      { id: "asyut",   name: "أسيوط",          lat: 27.1809, lon: 31.1837 },
      { id: "luxor",   name: "الأقصر",         lat: 25.6872, lon: 32.6396 },
      { id: "aswan",   name: "أسوان",          lat: 24.0889, lon: 32.8998 },
      { id: "portsaid",name: "بورسعيد",        lat: 31.2653, lon: 32.3019 },
      { id: "suez",    name: "السويس",         lat: 29.9668, lon: 32.5498 },
      { id: "ismailia",name: "الإسماعيلية",    lat: 30.5965, lon: 32.2715 },
      { id: "fayoum",  name: "الفيوم",         lat: 29.3084, lon: 30.8428 },
      { id: "minya",   name: "المنيا",         lat: 28.1099, lon: 30.7503 },
      { id: "sohag",   name: "سوهاج",          lat: 26.5591, lon: 31.6957 },
      { id: "qena",    name: "قنا",            lat: 26.1551, lon: 32.7160 },
      { id: "damietta",name: "دمياط",          lat: 31.4165, lon: 31.8133 },
      { id: "zagazig", name: "الزقازيق",       lat: 30.5877, lon: 31.5020 },
      { id: "banisuef",name: "بني سويف",       lat: 29.0661, lon: 31.0994 },
      { id: "sharm",   name: "شرم الشيخ",      lat: 27.9158, lon: 34.3300 },
      { id: "hurghada",name: "الغردقة",        lat: 27.2579, lon: 33.8116 }
    ],
    reminderDefault: "20:00"      // ميعاد التذكير اليومي بالورد
  },

  links: {
    quranAudioSurah: "https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/",
    quranAudioAyah: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/",
    aladhan: "https://api.aladhan.com/v1"
  }
};
