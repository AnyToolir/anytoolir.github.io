// ═══════════ AnyTool — منطق اصلی برنامه (وب) ═══════════
// تمام محاسبات توسط هستهٔ Rust (WASM) انجام می‌شود؛ این فایل فقط رابط کاربری است.

import init, { handle, core_version } from "../pkg/anytool_wasm.js";
import { t, faDigits, enDigits, num, D, setLang, getLang, setDigitsMode } from "./i18n.js";
import { initLiterature, updateLiteratureLang } from "./literature.js";
import { initCalc } from "./calc.js";
import { initFeeCalc } from "./feecalc.js";
import { initUnitConv } from "./unitconv.js";
import { initTimeZone } from "./timezone.js";
import { tipForJdn } from "./tips.js";
import { initGames } from "./games/index.js";
import { initWeather } from "./weather.js";
import { initNotes } from "./notes.js";
import { initPersonalize, applyVisualPrefs } from "./personalize.js";
import { initAge, initDigits, updateConvertLang } from "./extras-convert.js";
import { initLoan, initSalary, updateFinanceLang } from "./extras-finance.js";
import { initPassword, initQr, initTextCount, initBackup, updateToolsLang } from "./extras-tools.js";
import { initDatePicker, openDatePicker } from "./date-picker.js";
import { initFeatures } from "./features.js";

/* ─── ابزارها ─── */

const $ = (id) => document.getElementById(id);

function api(request) {
  return JSON.parse(handle(JSON.stringify(request)));
}

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._tm);
  toast._tm = setTimeout(() => (el.hidden = true), 2200);
}

function store(key, fallback) {
  try {
    const v = localStorage.getItem(`anytool.${key}`);
    return v === null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(`anytool.${key}`, JSON.stringify(value));
  } catch {}
}

/* ─── وضعیت برنامه ─── */

const state = {
  lang: store("lang", "fa"),
  theme: store("theme", "auto"),
  cal: store("cal", "jalali"),
  y: 1405,
  m: 1,
  todayJdn: null,
  today: null, // سلول «امروز»
  selectedJdn: null,
  hijriOffset: store("hijriOffset", 0),
  convention: store("convention", "tehran"),
  cityId: store("city", "tehran"),
  gps: store("gps", null), // {lat,lng,tz}
  cities: [],
  monthData: null,
};

/* ─── قالب‌بندی بر اساس زبان ─── */

function L(key, vars) {
  return t(state.lang, key, vars);
}

function dayNumber(cell) {
  const n = cell[state.cal === "greg" ? "greg" : state.cal === "hijri" ? "hijri" : "jalali"].d;
  return D(n);
}

function monthNames(cell) {
  // نام ماه‌ها برای پنل روز (با زبانِ جاری)
  const j = cell.jalali, g = cell.greg, h = cell.hijri;
  const fa = state.lang === "fa";
  const jm = (fa
    ? ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"]
    : ["Farvardin","Ordibehesht","Khordad","Tir","Mordad","Shahrivar","Mehr","Aban","Azar","Dey","Bahman","Esfand"])[j.m - 1];
  const gm = state.lang === "fa"
    ? ["ژانویه","فوریه","مارس","آوریل","مه","ژوئن","ژوئیه","اوت","سپتامبر","اکتبر","نوامبر","دسامبر"][g.m - 1]
    : ["January","February","March","April","May","June","July","August","September","October","November","December"][g.m - 1];
  const hm = (fa
    ? ["محرم","صفر","ربیع‌الاول","ربیع‌الثانی","جمادی‌الاول","جمادی‌الثانی","رجب","شعبان","رمضان","شوال","ذی‌القعده","ذی‌الحجه"]
    : ["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Shaaban","Ramadan","Shawwal","Dhu al-Qadah","Dhu al-Hijjah"])[h.m - 1];
  return { jm, gm, hm };
}

function fmtDates(cell) {
  const { jm, gm, hm } = monthNames(cell);
  const n = (x) => D(x);
  return {
    jalali: `${n(cell.jalali.d)} ${jm} ${n(cell.jalali.y)}`,
    greg: `${n(cell.greg.d)} ${gm} ${n(cell.greg.y)}`,
    hijri: `${n(cell.hijri.d)} ${hm} ${n(cell.hijri.y)}`,
  };
}

function weekdayName(cell) {
  const names =
    state.lang === "fa"
      ? ["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"]
      : ["Saturday","Sunday","Monday","Tuesday","Wednesday","Thursday","Friday"];
  return names[cell.weekday];
}

/* ─── بارگذاری و راه‌اندازی ─── */

async function boot() {
  try {
    await init();
  } catch (e) {
    $("wasmError").hidden = false;
    $("wasmError").textContent = L("wasmError");
    console.error(e);
    return;
  }

  // v0.9: تقویمِ پیش‌فرضِ زبان — بوت: بدونِ قفلِ دستی، دنبالِ زبان
  {
    const want = state.lang === "en" ? "greg" : "jalali";
    if (state.cal !== want && !localStorage.getItem("anytool.calLock")) {
      state.cal = want;
      save("cal", want);
    }
  }
  applyTheme();
  applyLang();

  // شهرها
  state.cities = api({ t: "cities" }).cities;
  // v0.7.5: سه شهرِ پیش‌فرضِ اوقات شرعی — تهران، مشهد، تبریز — همیشه اولِ فهرست
  {
    const tops = ["tehran", "mashhad", "tabriz"];
    state.cities.sort((a, b) => {
      const ai = tops.indexOf(a.id), bi = tops.indexOf(b.id);
      if (ai >= 0 || bi >= 0) return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
      return 0; // بقیه به ترتیبِ هسته
    });
  }
  fillCitySelect();
  // امروز (تاریخ محلی مرورگر)
  const now = new Date();
  state.today = api({ t: "convert", cal: "greg", y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });
  state.todayJdn = state.today.jdn;
  state.selectedJdn = state.todayJdn;

  // حالت اولیه از hash یا امروز
  let initCell = state.today;
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  if (hash.get("d")) {
    const jdn = parseInt(hash.get("d"), 10);
    if (Number.isFinite(jdn)) {
      initCell = api({ t: "day", jdn, today_jdn: state.todayJdn, hijri_offset: state.hijriOffset });
      state.selectedJdn = jdn;
    }
  }
  const key = state.cal === "greg" ? "greg" : state.cal === "hijri" ? "hijri" : "jalali";
  state.y = initCell[key].y;
  state.m = initCell[key].m;

  bindEvents();

  // پیش‌فرض‌های تبدیل تاریخ = امروز (با ارقامِ زبانِ جاری — bindEvents هم پیش‌پر می‌کند)
  $("diffA").value = D(`${state.today.jalali.y}/${String(state.today.jalali.m).padStart(2, "0")}/${String(state.today.jalali.d).padStart(2, "0")}`);

  renderAll();
  // بخش ادبیات: داستانِ روزِ شاهنامه و غزلِ روزِ حافظ
  initLiterature({ lang: state.lang, faDigits: D, todayJdn: state.todayJdn, t });
  initCalc();
  initFeeCalc();
  initUnitConv();
  initTimeZone();
  initGames();
  // آب‌و‌هوا، یادداشت‌ها و شخصی‌سازی (v0.7)
  initWeather({ cities: state.cities, api });
  initNotes({ api, todayJdn: state.todayJdn });
  // v1.1: ابزارهای جدید — سن/اعداد، وام/حقوق، رمز/QR/شمارشگر/پشتیبان
  initAge({ api, toast, lang: () => state.lang, todayJdn: () => state.todayJdn, hijriOffset: () => state.hijriOffset });
  initDigits({ toast });
  initLoan();
  initSalary();
  initPassword({ toast });
  initQr({ toast });
  initTextCount();
  initBackup({ toast });
  // v1.2: انتخابگر تاریخ شمسی + صفحهٔ امکانات
  initDatePicker({ api, hijriOffset: () => state.hijriOffset, todayJdn: () => state.todayJdn });
  initFeatures({ go: goToTool });
  initPersonalize({
    cities: state.cities,
    getLang: () => state.lang,
    getTheme: () => state.theme,
    getCal: () => state.cal,
    getOffset: () => state.hijriOffset,
    getConvention: () => state.convention,
    getCity: () => state.cityId,
    setLanguage: (v) => { state.lang = v; save("lang", v); syncCalWithLang(); applyLang(); fillCitySelect(); renderAll(); },
    setTheme: (v) => { state.theme = v; save("theme", v); applyTheme(); },
    setCal: (v) => { state.cal = v; save("cal", v); const key = v === "greg" ? "greg" : v === "hijri" ? "hijri" : "jalali"; const cell = state.dayCell || state.today; state.y = cell[key].y; state.m = cell[key].m; document.querySelectorAll(".cal-chip").forEach((c) => c.classList.toggle("active", c.dataset.cal === v)); renderMonth(); renderDayPanel(); },
    setOffset: (v) => { state.hijriOffset = v; save("hijriOffset", v); renderAll(); },
    setConvention: (v) => { state.convention = v; save("convention", v); renderPrayer(); },
    setCity: (v) => { state.cityId = v; state.gps = null; save("city", v); save("gps", null); fillCitySelect(); renderPrayer(); renderQibla(); },
    refresh: () => { renderAll(); },
    reset: () => { state.theme = "auto"; state.cal = "jalali"; state.hijriOffset = 0; state.convention = "tehran"; save("theme", "auto"); save("cal", "jalali"); save("hijriOffset", 0); save("convention", "tehran"); applyTheme(); renderAll(); },
  });
  registerSW();
}

function registerSW() {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

/* ─── پوسته: زبان و تم ─── */

function applyTheme() {
  const resolved =
    state.theme === "auto"
      ? window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark"
      : state.theme;
  document.documentElement.dataset.theme = resolved;
}
window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", applyTheme);

function applyLang() {
  setLang(state.lang);
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === "fa" ? "rtl" : "ltr";
  $("langLabel").textContent = state.lang === "fa" ? "EN" : "فا";
  $("brandTag").textContent = L("brandTag");
  document.querySelector(".brand-text strong").textContent = state.lang === "fa" ? "AnyTool" : "AnyTool";
  $("brandHome").title = L("brandHome");
  $("brandHome").setAttribute("aria-label", "AnyTool — " + L("brandHome"));
  // عنوان صفحه
  document.title = state.lang === "fa" ? "AnyTool | جعبه‌ابزار آنلاین فارسی، تقویم و ابزارهای روزمره" : "AnyTool | The Persian Online Toolbox — Calendar, Prayer Times & Everyday Tools";
  // زبانه‌ها و متن‌های ثابت — v1.1: گروه‌بندی (تبدیل‌ها/مالی/ابزارها با زیرمنو)
  const tabs = { calendar: "tabCalendar", convert: "tabConverters", calc: "tabCalc", fee: "tabFinance", prayer: "tabPrayer", lit: "tabLit", games: "tabGames", weather: "tabWeather", notes: "tabNotes", tools: "tabTools", features: "tabFeatures" };
  // زیرتب‌های اوقات شرعی (اوقات / قبله)
  $("qiblaTitle").textContent = L("qiblaTitle");
  document.querySelectorAll("#prayerSubtabs .prayer-subtab").forEach((b) => {
    b.textContent = b.dataset.sub === "prayer" ? "🕐 " + L("prayerTitle") : "🧭 " + L("qiblaTitle");
  });
  for (const [el, key] of Object.entries(tabs)) document.querySelector(`[data-tab="${el}"]`).textContent = L(key);
  // برچسبِ زیرمنوهای گروهی
  document.querySelectorAll(".group-subtab").forEach((b) => { b.textContent = L(b.dataset.i18n); });
  updateConvertLang();
  updateFinanceLang();
  updateToolsLang();
  $("btnToday").textContent = L("today");
  $("btnPrev").setAttribute("aria-label", L("prevMonth"));
  $("btnNext").setAttribute("aria-label", L("nextMonth"));
  document.querySelector('[data-cal="jalali"]').textContent = L("solar");
  document.querySelector('[data-cal="greg"]').textContent = L("gregorian");
  document.querySelector('[data-cal="hijri"]').textContent = L("lunar");
  document.querySelector("#tab-convert h2").textContent = L("tabConvert");
  document.querySelector(".conv-form label").textContent = L("fromCalendar");
  $("convCal").options[0].textContent = L("jalaliDate");
  $("convCal").options[1].textContent = L("gregDate");
  $("convCal").options[2].textContent = L("hijriDate");
  // v1.2: برچسب‌ها با closest پیدا می‌شوند (ورودی‌ها حالا داخلِ .cal-input-row هستند)
  const labelOf = (id) => $(id).closest(".field")?.querySelector("label");
  labelOf("convY").textContent = L("year");
  labelOf("convM").textContent = L("month");
  labelOf("convD").textContent = L("day");
  $("btnConvert").textContent = L("convertBtn");
  document.querySelector("#tab-convert .card:nth-child(2) h2").textContent = L("distanceTitle");
  labelOf("diffA").textContent = L("dateA");
  labelOf("diffB").textContent = L("dateB");
  $("diffA").placeholder = L("dateExample");
  $("diffB").placeholder = L("dateExample");
  $("btnDiff").textContent = L("convertBtn");
  // ارقامِ ورودی‌های موجود هم با زبانِ تازه بازنویسی شوند
  ["convY", "convM", "convD", "diffA", "diffB"].forEach((id) => {
    const el = $(id);
    const raw = enDigits(el.value).replace(/[^\d/]/g, "");
    if (raw) el.value = D(raw);
  });
  document.querySelector("#prayerTitle").textContent = L("prayerTitle");
  $("qiblaTitle").textContent = L("qiblaTitle");
  $("searchTitle").textContent = L("searchTitle");
  $("searchInput").placeholder = L("searchPlaceholder");
  $("btnGps").querySelector("span").textContent = L("myLocation");
  $("meTitle").textContent = L("monthEventsTitle");
  // سرصفحه‌های ثابتِ کارت به کارت
  const feeStatics = { feeTitle: "feeTitle", feeS1: "feeS1", feeS2: "feeS2", feeS3: "feeS3", feeS4: "feeS4", feeS4sub: "feeS4sub", feeS5: "feeS5", feeS5p1: "feeS5p1", feeS5p2: "feeS5p2", feeAmountLabel: "feeAmountLabel", thRow: "thRow", thService: "thService", thCat: "thCat", thType: "thType", thFee: "thFee" };
  for (const [id, key] of Object.entries(feeStatics)) {
    const el = $(id);
    if (el) el.textContent = L(key);
  }
  const svcSearch = $("feeSvcSearch");
  if (svcSearch) svcSearch.placeholder = L("feeSvcSearch");
  document.querySelectorAll(".fee-svc-filters button").forEach((b) => {
    b.textContent = L(b.dataset.f === "all" ? "feeSvcAll" : b.dataset.f === "fixed" ? "feeSvcFixed" : "feeSvcDep");
  });
  const fv = document.getElementById("footerVersion");
  if (fv) fv.textContent = "v1.2.0";
  updateLiteratureLang(state.lang, D);
  // تنظیمات
  const dlg = $("settingsDlg");
  dlg.querySelector("h2").textContent = L("settings");
  const labels = ["setLang","setTheme","setCal","setOffset","setConvention"];
  const keys = ["language","theme","primaryCal","hijriOffset","convention"];
  labels.forEach((id, i) => (document.querySelector(`label[for="${id}"]`).textContent = L(keys[i])));
  dlg.querySelector('option[value="auto"]').textContent = L("themeAuto");
  dlg.querySelector('option[value="dark"]').textContent = L("themeDark");
  dlg.querySelector('option[value="light"]').textContent = L("themeLight");
  dlg.querySelector('option[value="jalali"]').textContent = L("jalaliDate");
  dlg.querySelector('option[value="greg"]').textContent = L("gregDate");
  dlg.querySelector('option[value="hijri"]').textContent = L("hijriDate");
  dlg.querySelector(".setting-actions .ghost-btn").textContent = L("close");
}

/* ─── رندر تقویم ─── */

function renderAll() {
  renderMonth();
  renderDayPanel();
  renderPrayer();
  renderQibla();
}


/** ─── انتخابگرِ ماه و سال (v0.7.3) ─── */

const PICKER_MONTHS = {
  jalali: {
    fa: ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"],
    en: ["Farvardin","Ordibehesht","Khordad","Tir","Mordad","Shahrivar","Mehr","Aban","Azar","Dey","Bahman","Esfand"],
  },
  greg: {
    fa: ["ژانویه","فوریه","مارس","آوریل","مه","ژوئن","ژوئیه","اوت","سپتامبر","اکتبر","نوامبر","دسامبر"],
    en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
  },
  hijri: {
    fa: ["محرم","صفر","ربیع‌الاول","ربیع‌الثانی","جمادی‌الاول","جمادی‌الثانی","رجب","شعبان","رمضان","شوال","ذی‌القعده","ذی‌الحجه"],
    en: ["Muharram","Safar","Rabi al-Awwal","Rabi al-Thani","Jumada al-Awwal","Jumada al-Thani","Rajab","Shaban","Ramadan","Shawwal","Dhu al-Qadah","Dhu al-Hijjah"],
  },
};
let pickerSig = "";

function syncPickers() {
  const cal = state.cal;
  const lang = state.lang;
  // سالِ مرجعِ همین تقویم از «امروز»
  const baseY = cal === "greg" ? state.today.greg.y : cal === "hijri" ? state.today.hijri.y : state.today.jalali.y;
  const sig = `${cal}|${lang}|${baseY}`;
  if (sig !== pickerSig) {
    pickerSig = sig;
    const months = PICKER_MONTHS[cal][lang];
    $("pickMonth").innerHTML = months.map((m, i) => `<option value="${i + 1}">${m}</option>`).join("");
    const ys = [];
    for (let y = baseY - 80; y <= baseY + 25; y++) ys.push(y);
    $("pickYear").innerHTML = ys.map((y) => `<option value="${y}">${lang === "fa" ? D(y) : y}</option>`).join("");
    $("pickMonth").title = L("pickMonth");
    $("pickYear").title = L("pickYear");
  }
  $("pickMonth").value = String(state.m);
  $("pickYear").value = String(state.y);
}

/** پرشِ دستی به ماه/سال — روزِ نخستِ ماهِ جدید انتخاب می‌شود */
function jumpTo(y, m) {
  if (!y || !m) return;
  state.y = y;
  state.m = m;
  renderMonth();
  const res = api({ t: "convert", cal: state.cal, y, m, d: 1, hijri_offset: state.hijriOffset, today_jdn: state.todayJdn });
  if (!res.error && res.jdn) selectJdn(res.jdn, { navigate: false });
}


/* ─── همگام‌سازیِ تقویمِ اصلی با زبان (v0.9) ───
   زبانِ فارسی ← تقویمِ شمسی؛ انگلیسی ← میلادی.
   اگر کاربر در همین نشست تقویم را دستی عوض کرده باشد (state.calLock)
   انتخابِ خودش محفوظ می‌ماند. */
function syncCalWithLang() {
  const want = state.lang === "en" ? "greg" : "jalali";
  if (state.calLock || state.cal === want) return;
  state.cal = want;
  save("cal", want);
  const key = want === "greg" ? "greg" : "jalali";
  const cell = state.dayCell || state.today;
  state.y = cell[key].y;
  state.m = cell[key].m;
  document.querySelectorAll(".cal-chip").forEach((c) => c.classList.toggle("active", c.dataset.cal === want));
}

function renderMonth() {
  const data = api({ t: "month", cal: state.cal, y: state.y, m: state.m, hijri_offset: state.hijriOffset, today_jdn: state.todayJdn });
  if (data.error) {
    state.y = state.cal === "greg" ? state.today.greg.y : state.cal === "hijri" ? state.today.hijri.y : state.today.jalali.y;
    state.m = 1;
    return renderMonth();
  }
  state.monthData = data;

  // سربرگ ماه
  const monthName = state.lang === "fa" ? data.monthNameFa : data.monthNameEn;
  $("monthTitle").textContent = `${monthName} ${state.lang === "fa" ? data.yearLabel : D(data.y)}`;
  const meta = [];
  const animal = state.lang === "fa" ? data.animalFa : data.animalEn;
  meta.push(`<span>${L("animalYear", { v: animal })}</span>`);
  const season = state.lang === "fa" ? data.seasonFa : data.seasonEn;
  meta.push(`<span>${L("season", { v: season })}</span>`);
  meta.push(`<b>${L("holidaysInMonth", { v: D(data.holidaysCount) })}</b>`);
  const leap = state.lang === "fa" ? (data.leap[state.cal === "greg" ? "greg" : state.cal === "hijri" ? "hijri" : "jalali"] ? "کبیسه" : "غیر کبیسه") : (data.leap[state.cal] ? "leap year" : "common year");
  meta.push(`<span>${leap}</span>`);
  $("monthMeta").innerHTML = meta.join("");
  syncPickers();

  // شبکه
  const cal = $("calendar");
  cal.innerHTML = "";
  // روزهایی که یادداشتِ مرتبط دارند (از اپِ یادداشت)
  const noteDays = new Set(store("notesV2", []).flatMap((n) => [n.jdn, n.createdJdn].filter(Boolean)));
  const wdRow = document.createElement("div");
  wdRow.className = "cal-weekdays";
  const wdNames = state.lang === "fa" ? ["ش","ی","د","س","چ","پ","ج"] : ["Sa","Su","Mo","Tu","We","Th","Fr"];
  wdNames.forEach((w, i) => {
    const el = document.createElement("div");
    el.className = "cal-wd" + (i === 6 ? " fri" : "");
    el.textContent = w;
    wdRow.appendChild(el);
  });
  cal.appendChild(wdRow);

  for (const week of data.weeks) {
    const row = document.createElement("div");
    row.className = "cal-week";
    for (const cell of week) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "day" + (cell.other ? " other" : "") + (cell.friday ? " fri" : "") + (cell.holiday ? " holiday" : "") + (cell.today ? " today" : "") + (cell.jdn === state.selectedJdn ? " selected" : "");
      btn.dataset.jdn = cell.jdn;
      const main = document.createElement("span");
      main.className = "d-main";
      main.textContent = dayNumber(cell);
      btn.appendChild(main);
      // زیرنویس: روز دو تقویم دیگر
      const sub = document.createElement("span");
      sub.className = "d-sub";
      const others =
        state.cal === "jalali"
          ? [cell.hijri.d, cell.greg.d]
          : state.cal === "greg"
            ? [cell.jalali.d, cell.hijri.d]
            : [cell.jalali.d, cell.greg.d];
      sub.textContent = others.map((x) => D(x)).join(" · ");
      btn.appendChild(sub);
      if (cell.occ.length && !cell.other) btn.title = cell.occ.map((o) => (state.lang === "fa" ? o.fa : o.en)).join("، ");
      if (noteDays.has(cell.jdn)) btn.classList.add("has-note");
      row.appendChild(btn);
    }
    cal.appendChild(row);
  }
  renderMonthEvents(data);
}

/* ─── رخدادها و تعطیلاتِ ماه ─── */

function renderMonthEvents(data) {
  const list = $("monthEventsList");
  if (!list) return;
  const rows = [];
  for (const week of data.weeks) {
    for (const cell of week) {
      if (cell.other || !cell.occ || !cell.occ.length) continue;
      for (const o of cell.occ) {
        rows.push({ d: dayNumber(cell), jdn: cell.jdn, fa: o.fa, en: o.en, kind: o.kind, holiday: !!cell.holiday, today: !!cell.today });
      }
    }
  }
  rows.sort((a, b) => (a.jdn % 10000) - (b.jdn % 10000));
  if (!rows.length) {
    list.innerHTML = `<div class="me-empty">${L("noData")}</div>`;
    return;
  }
  list.innerHTML = rows.map((r) => {
    const txt = state.lang === "fa" ? r.fa : r.en;
    const kindLabel = state.lang === "fa"
      ? (r.kind === "holiday" ? "تعطیل رسمی" : r.kind === "lunar" ? "قمری" : r.kind === "world" ? "جهانی" : "مناسبت")
      : (r.kind === "holiday" ? "official holiday" : r.kind === "lunar" ? "lunar" : r.kind === "world" ? "world" : "occasion");
    return `<button class="me-row${r.holiday ? " hol" : ""}${r.today ? " now" : ""}" data-jdn="${r.jdn}">
      <span class="me-day">${D(r.d)}</span>
      <span class="me-text">${txt}</span>
      <span class="me-badge k-${r.kind}">${kindLabel}</span>
    </button>`;
  }).join("");
}

/* ─── پنل روز ─── */

function renderDayPanel() {
  const cell = api({ t: "day", jdn: state.selectedJdn, hijri_offset: state.hijriOffset, today_jdn: state.todayJdn });
  state.dayCell = cell;
  $("dayTitle").textContent = state.lang === "fa" ? cell.titleFa : cell.titleEn;
  $("daySub").textContent = `${weekdayName(cell)} · ${L("jdn")}: ${D(cell.jdn)}`;

  const f = fmtDates(cell);
  const rows = [
    ["jalaliDate", f.jalali, state.cal === "jalali"],
    ["gregDate", f.greg, state.cal === "greg"],
    ["hijriDate", f.hijri, state.cal === "hijri"],
  ];
  $("dayDates").innerHTML = rows
    .map(
      ([key, val, primary]) =>
        `<div class="date-row${primary ? " primary-row" : ""}"><span class="dt-label">${L(key)}</span><span class="dt-val">${val}</span></div>`
    )
    .join("");

  // مناسبت‌ها
  if (cell.occ.length) {
    $("dayOcc").innerHTML = cell.occ
      .map((o) => `<div class="occ-chip k-${o.kind}"><span>${state.lang === "fa" ? o.fa : o.en}${o.computed ? " ✦" : ""}</span></div>`)
      .join("");
  } else {
    $("dayOcc").innerHTML = `<div class="empty-note">${L("noData")}</div>`;
  }

  // فراداده
  const chips = [
    L("animalYear", { v: state.lang === "fa" ? cell.animalFa : cell.animalEn }),
    L("season", { v: state.lang === "fa" ? cell.seasonFa : cell.seasonEn }),
  ];
  $("dayMeta").innerHTML = chips.map((c) => `<span class="meta-chip">${c}</span>`).join("");

  // نکتهٔ کارآفرینیِ همین روز
  $("tipTitle").textContent = L("tipTitle");
  $("tipText").textContent = tipForJdn(state.selectedJdn, state.lang);

}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/* ─── کارتِ تصویریِ تاریخ (v1.1) ─── */

function cellFileName(cell) {
  const j = cell.jalali;
  return `${j.y}-${String(j.m).padStart(2, "0")}-${String(j.d).padStart(2, "0")}`;
}

async function drawShareCard(cell) {
  const canvas = $("shareCanvas");
  const c = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const fa = state.lang === "fa";
  const F = fa ? "Shabnam" : "Shabnam";

  // فونت‌ها آماده باشند
  try {
    await Promise.all([
      document.fonts.load("700 120px " + F),
      document.fonts.load("400 40px " + F),
    ]);
    await document.fonts.ready;
  } catch {}

  // پس‌زمینه: گرادیانِ تیرهٔ برند
  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0d1520");
  bg.addColorStop(0.55, "#12222e");
  bg.addColorStop(1, "#0d1a24");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  // هالهٔ فیروزه‌ایِ ملایم
  const glow = c.createRadialGradient(W * 0.85, H * 0.12, 40, W * 0.85, H * 0.12, 620);
  glow.addColorStop(0, "rgba(79, 184, 168, 0.16)");
  glow.addColorStop(1, "rgba(79, 184, 168, 0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);

  // ─── لوگو: Aی هندسی + نقطهٔ مسی (همان هدر) ───
  const lx = 96, ly = 118, ls = 116; // مرکز و مقیاس
  c.lineCap = "round";
  c.lineWidth = 13;
  c.strokeStyle = "#4fb8a8";
  const top = { x: lx, y: ly - ls * 0.65 };
  const botL = { x: lx - ls * 0.52, y: ly + ls * 0.65 };
  const botR = { x: lx + ls * 0.52, y: ly + ls * 0.65 };
  const barY = ly + ls * 0.2;
  c.beginPath(); c.moveTo(top.x, top.y); c.lineTo(botL.x, botL.y); c.stroke();
  c.beginPath(); c.moveTo(top.x, top.y); c.lineTo(botR.x, botR.y); c.stroke();
  c.beginPath(); c.moveTo(lx - ls * 0.3, barY); c.lineTo(lx + ls * 0.44, barY); c.stroke();
  c.fillStyle = "#d97e4a";
  c.beginPath(); c.arc(lx + ls * 0.62, barY, 13, 0, Math.PI * 2); c.fill();

  // برند
  c.fillStyle = "#f2f7fa";
  c.font = `700 64px ${F}`;
  c.textAlign = fa ? "right" : "left";
  c.textBaseline = "alphabetic";
  c.fillText("AnyTool", fa ? W - 96 : 96, 158);
  c.fillStyle = "#8fa8b8";
  c.font = `400 36px ${F}`;
  c.fillText(L("brandTag"), fa ? W - 96 : 96, 210);

  // جداکننده
  c.strokeStyle = "rgba(79, 184, 168, 0.35)";
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(96, 300); c.lineTo(W - 96, 300); c.stroke();

  // ─── روزِ هفته ───
  c.fillStyle = "#4fb8a8";
  c.font = `700 54px ${F}`;
  c.fillText(weekdayName(cell), fa ? W - 96 : 96, 400);

  // ─── روزِ بزرگِ شمسی ───
  const { jm, gm, hm } = monthNames(cell);
  c.fillStyle = "#ffffff";
  c.font = `700 200px ${F}`;
  const jday = D(cell.jalali.d);
  c.fillText(jday, fa ? W - 96 : 96, 600);

  // ماه و سالِ شمسی
  c.font = `700 64px ${F}`;
  c.fillStyle = "#e8f0f4";
  c.fillText(`${jm} ${D(cell.jalali.y)}`, fa ? W - 96 : 96, 700);

  // میلادی و قمری
  c.font = `400 42px ${F}`;
  c.fillStyle = "#9fb3c8";
  c.fillText(`${L("gregDate")}: ${D(cell.greg.d)} ${gm} ${D(cell.greg.y)}`, fa ? W - 96 : 96, 780);
  c.fillText(`${L("hijriDate")}: ${D(cell.hijri.d)} ${hm} ${D(cell.hijri.y)}`, fa ? W - 96 : 96, 845);

  // ─── مناسبت‌ها ───
  const occs = (cell.occ || []).slice(0, 2).map((o) => (fa ? o.fa : o.en));
  let oy = 940;
  if (occs.length) {
    for (const occ of occs) {
      // پس‌زمینهٔ چیپ
      c.font = `700 44px ${F}`;
      const tw = c.measureText(occ).width;
      const pad = 34;
      const bw = tw + pad * 2;
      const bx = fa ? W - 96 - bw : 96;
      c.fillStyle = "rgba(79, 184, 168, 0.14)";
      roundRect(c, bx, oy - 60, bw, 84, 42);
      c.fill();
      c.strokeStyle = "rgba(79, 184, 168, 0.45)";
      c.lineWidth = 2.5;
      roundRect(c, bx, oy - 60, bw, 84, 42);
      c.stroke();
      c.fillStyle = "#7fd4c6";
      c.textAlign = fa ? "right" : "left";
      c.fillText(occ, fa ? W - 96 - pad : 96 + pad, oy);
      oy += 124;
    }
  }

  // ─── پانویس ───
  c.strokeStyle = "rgba(79, 184, 168, 0.35)";
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(96, H - 200); c.lineTo(W - 96, H - 200); c.stroke();
  c.fillStyle = "#8fa8b8";
  c.font = `400 40px ${F}`;
  c.textAlign = fa ? "right" : "left";
  c.fillText("anytool.ir", fa ? W - 96 : 96, H - 120);
  c.fillStyle = "#5f7488";
  c.font = `400 32px ${F}`;
  c.textAlign = fa ? "left" : "right";
  c.fillText(fa ? "جعبه‌ابزارِ آنلاینِ فارسی" : "The Persian Online Toolbox", fa ? 96 : W - 96, H - 120);
  c.textAlign = fa ? "right" : "left";
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* ─── ناوبری ─── */

function shiftMonth(delta) {
  let m = state.m + delta;
  let y = state.y;
  if (m > 12) { m = 1; y += 1; }
  if (m < 1) { m = 12; y -= 1; }
  state.y = y;
  state.m = m;
  renderMonth();
}

function selectJdn(jdn, { navigate = true } = {}) {
  state.selectedJdn = jdn;
  if (navigate) {
    // اگر روز انتخابی در ماه جاری نیست، ماه را جابه‌جا کن
    const cell = api({ t: "day", jdn, hijri_offset: state.hijriOffset, today_jdn: state.todayJdn });
    const key = state.cal === "greg" ? "greg" : state.cal === "hijri" ? "hijri" : "jalali";
    if (cell[key].y !== state.y || cell[key].m !== state.m) {
      state.y = cell[key].y;
      state.m = cell[key].m;
      renderMonth();
    }
  }
  renderMonth();
  renderDayPanel();
  history.replaceState(null, "", `#d=${jdn}`);
}

function goToday() {
  selectJdn(state.todayJdn);
}

/* ─── تبدیل تاریخ ─── */

function doConvert() {
  const y = parseInt(enDigits($("convY").value), 10);
  const m = parseInt(enDigits($("convM").value), 10);
  const d = parseInt(enDigits($("convD").value), 10);
  const cal = $("convCal").value;
  const res = api({ t: "convert", cal, y, m, d, hijri_offset: state.hijriOffset, today_jdn: state.todayJdn });
  const box = $("convResult");
  if (res.error) {
    box.innerHTML = `<div class="result-box"><span class="err">${L("invalidDate")}</span></div>`;
    return;
  }
  const f = fmtDates(res);
  const nextHoliday = res.occ.filter((o) => o.kind === "official");
  box.innerHTML = `
    <div class="result-box"><span>${L("jalaliDate")}</span><b>${f.jalali}</b></div>
    <div class="result-box"><span>${L("gregDate")}</span><b>${f.greg}</b></div>
    <div class="result-box"><span>${L("hijriDate")}</span><b>${f.hijri}</b></div>
    <div class="result-box"><span>${L("weekday")}</span><b>${weekdayName(res)}</b></div>
    <div class="result-box"><span>${L("jdn")}</span><b>${D(res.jdn)}</b></div>
    ${nextHoliday.length ? `<div class="result-box"><span>${L("official")}</span><b>${state.lang === "fa" ? nextHoliday[0].fa : nextHoliday[0].en}</b></div>` : ""}
  `;
}

function parseJalali(text) {
  const parts = enDigits(text).split(/[/\-.]/).map((x) => parseInt(x, 10));
  if (parts.length !== 3 || parts.some((x) => !Number.isFinite(x))) return null;
  return { y: parts[0], m: parts[1], d: parts[2] };
}

function doDiff() {
  const a = parseJalali($("diffA").value);
  const b = parseJalali($("diffB").value);
  const box = $("diffResult");
  if (!a || !b) {
    box.innerHTML = `<div class="result-box"><span class="err">${L("invalidDate")}</span></div>`;
    return;
  }
  const ra = api({ t: "convert", cal: "jalali", y: a.y, m: a.m, d: a.d });
  const rb = api({ t: "convert", cal: "jalali", y: b.y, m: b.m, d: b.d });
  if (ra.error || rb.error) {
    box.innerHTML = `<div class="result-box"><span class="err">${L("invalidDate")}</span></div>`;
    return;
  }
  const days = Math.abs(ra.jdn - rb.jdn);
  if (days === 0) {
    box.innerHTML = `<div class="result-box"><span>${L("sameDay")}</span></div>`;
    return;
  }
  box.innerHTML = `<div class="result-box">${L("diffResult", {
    days: D(days),
    weeks: D((days / 7).toFixed(1)),
    months: D((days / 30.44).toFixed(1)),
  })}</div>`;
}

/* ─── اوقات شرعی ─── */

function currentLocation() {
  if (state.gps) return state.gps;
  const city = state.cities.find((c) => c.id === state.cityId) || state.cities[0];
  return { lat: city.lat, lng: city.lng, tz: city.tz };
}

function fillCitySelect() {
  const sel = $("prayerCity");
  sel.innerHTML = "";
  for (const c of state.cities) {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = state.lang === "fa" ? c.fa : c.en;
    if (c.id === state.cityId) opt.selected = true;
    sel.appendChild(opt);
  }
}

function renderPrayer() {
  const loc = currentLocation();
  const res = api({ t: "prayer", jdn: state.todayJdn, lat: loc.lat, lng: loc.lng, tz: loc.tz, convention: state.convention });
  const items = [
    ["fajr", "fajr"], ["sunrise", "sunrise"], ["dhuhr", "dhuhr"], ["asr", "asr"],
    ["sunset", "sunset"], ["maghrib", "maghrib"], ["isha", "isha"], ["midnight", "midnight"],
  ];
  const now = new Date();
  const nowH = now.getHours() + now.getMinutes() / 60;
  let nextKey = null;
  for (const [k] of items) {
    if (Number.isFinite(res[k]) && res[k] > nowH) { nextKey = k; break; }
  }
  $("prayerTable").innerHTML = items
    .map(([k, key]) => {
      const fmt = res[`${k}Fmt`];
      const shown = D(fmt);
      return `<div class="pt-cell${k === nextKey ? " next" : ""}"><span class="pt-name">${L(key)}${k === nextKey ? " · " + L("nextPrayer") : ""}</span><span class="pt-time">${shown}</span></div>`;
    })
    .join("");
  $("prayerNote").textContent = L("prayerNote", { conv: state.convention });
}

/* ─── قبله ─── */

function renderQibla() {
  const loc = currentLocation();
  const res = api({ t: "qibla", lat: loc.lat, lng: loc.lng });
  const bearing = res.bearing;
  drawQiblaDial(bearing);
  $("qiblaInfo").innerHTML = `
    <span>${L("qiblaBearing", { v: D(Math.round(bearing)) })}</span>
    <span>${L("qiblaDistance", { v: D(Math.round(res.distanceKm)) })}</span>
  `;
}

function drawQiblaDial(bearing) {
  const svg = $("qiblaDial");
  const c = 130, r = 110;
  const marks = [];
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 - 90) * (Math.PI / 180);
    const long = i % 18 === 0 ? 16 : i % 2 === 0 ? 9 : 5;
    marks.push(
      `<line x1="${c + Math.cos(a) * r}" y1="${c + Math.sin(a) * r}" x2="${c + Math.cos(a) * (r - long)}" y2="${c + Math.sin(a) * (r - long)}" stroke="currentColor" stroke-width="${i % 18 === 0 ? 2.4 : 1}" opacity="${i % 2 === 0 ? 0.9 : 0.35}" />`
    );
  }
  const rad = (bearing - 90) * (Math.PI / 180);
  const kx = c + Math.cos(rad) * (r - 26);
  const ky = c + Math.sin(rad) * (r - 26);
  const labels = []; // برچسب‌های جهت در SVG زیر رندر می‌شوند
  const N = state.lang === "fa" ? "ش" : "N";
  const E = state.lang === "fa" ? "خ" : "E";
  const S = state.lang === "fa" ? "ج" : "S";
  const W = state.lang === "fa" ? "غ" : "W";
  svg.innerHTML = `
    <g id="dialGroup" style="transform-origin: 130px 130px">
      <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--line)" stroke-width="2" />
      ${marks.join("")}
      <text x="${c}" y="${c - r + 30}" text-anchor="middle" fill="var(--holiday)" font-weight="700" font-size="15">${N}</text>
      <text x="${c + r - 26}" y="${c + 5}" text-anchor="middle" fill="var(--muted)" font-size="12">${E}</text>
      <text x="${c}" y="${c + r - 20}" text-anchor="middle" fill="var(--muted)" font-size="12">${S}</text>
      <text x="${c - r + 26}" y="${c + 5}" text-anchor="middle" fill="var(--muted)" font-size="12">${W}</text>
      <line x1="${c}" y1="${c}" x2="${kx}" y2="${ky}" stroke="var(--primary)" stroke-width="4" stroke-linecap="round" />
      <circle cx="${c}" cy="${c}" r="5" fill="var(--accent)" />
      <rect x="${kx - 7}" y="${ky - 7}" width="14" height="14" rx="3" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" transform="rotate(${bearing} ${kx} ${ky})" />
    </g>
    <text x="${c}" y="${c + r + 22}" text-anchor="middle" fill="var(--muted)" font-size="11">${D(Math.round(bearing))}°</text>
  `;
  svg.dataset.bearing = bearing;
}

// چرخش صفحه با قطب‌نمای دستگاه (در صورت پشتیبانی)
window.addEventListener("deviceorientationabsolute", (e) => {
  if (e.alpha === null) return;
  rotateDial(e.alpha);
});
window.addEventListener("deviceorientation", (e) => {
  if (e.alpha === null || e.webkitCompassHeading !== undefined) return;
  rotateDial(e.alpha);
});
window.addEventListener("compassneedscalibration", () => toast(L("qiblaNote")));

function rotateDial(alpha) {
  const g = document.querySelector("#dialGroup");
  const svg = $("qiblaDial");
  if (!g || !svg || !svg.dataset.bearing) return;
  const heading = 360 - alpha;
  g.style.transform = `rotate(${-heading}deg)`;
}

/* ─── جست‌وجو ─── */

let searchTimer = null;
function doSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    const q = $("searchInput").value.trim();
    const res = api({ t: "search", q });
    const ul = $("searchResults");
    ul.innerHTML = "";
    if (!q) return;
    if (!res.results.length) {
      ul.innerHTML = `<li class="empty-note" style="list-style:none;padding:8px 4px">${L("noResults")}</li>`;
      return;
    }
    for (const r of res.results) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      const monthsFa = {
        solar: ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"],
        lunar: ["محرم","صفر","ربیع‌الاول","ربیع‌الثانی","جمادی‌الاول","جمادی‌الثانی","رجب","شعبان","رمضان","شوال","ذی‌القعده","ذی‌الحجه"],
        greg: ["ژانویه","فوریه","مارس","آوریل","مه","ژوئن","ژوئیه","اوت","سپتامبر","اکتبر","نوامبر","دسامبر"],
      };
      const month = monthsFa[r.cal][r.month - 1];
      const dateChip = state.lang === "fa" ? `${D(r.day)} ${month}` : `${month} ${D(r.day)}`;
      btn.innerHTML = `<span>${state.lang === "fa" ? r.fa : r.en}${r.holiday ? "، " + L("official") : ""}</span><span class="sr-date">${dateChip}</span>`;
      btn.addEventListener("click", () => jumpToOccasion(r));
      li.appendChild(btn);
      ul.appendChild(li);
    }
  }, 220);
}

function jumpToOccasion(r) {
  const today = state.today;
  const y = r.cal === "solar" ? today.jalali.y : r.cal === "lunar" ? today.hijri.y : today.greg.y;
  const cal = r.cal === "solar" ? "jalali" : r.cal === "lunar" ? "hijri" : "greg";
  const res = api({ t: "convert", cal, y, m: r.month, d: r.day, hijri_offset: state.hijriOffset });
  if (res.jdn) {
    switchTab("calendar");
    selectJdn(res.jdn);
    // اگر مناسبت قمری امسال گذشته، سال بعد را نشان بده
    if (res.jdn < state.todayJdn - 300 && r.cal === "lunar") {
      const res2 = api({ t: "convert", cal: "hijri", y: y + 1, m: r.month, d: r.day, hijri_offset: state.hijriOffset });
      if (!res2.error) selectJdn(res2.jdn);
    }
  }
}

/* ─── زبانه‌ها و رویدادها ─── */

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${name}`));
}

/** v1.2: رفتنِ مستقیم به یک ابزار (از صفحهٔ امکانات) — تب + زیرگروه + اسکرول به بالا */
function goToTool(tab, sub) {
  if (tab === "settings") {
    $("btnSettings").click();
    return;
  }
  switchTab(tab);
  if (sub) {
    const btn = document.querySelector(`#tab-${tab} [data-sub="${sub}"]`);
    if (btn) btn.click(); // هندلرِ موجود، زیرگروه را فعال می‌کند
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function bindEvents() {
  // زبانه‌ها
  $("tabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (btn) switchTab(btn.dataset.tab);
  });

  // زیرمنوهای گروهی (تبدیل‌ها / مالی / ابزارها) — همان الگوی اوقات/قبله
  const bindGroupSubtabs = (barId) => {
    const bar = $(barId);
    bar.addEventListener("click", (e) => {
      const b = e.target.closest(".group-subtab");
      if (!b) return;
      bar.querySelectorAll(".group-subtab").forEach((x) => x.classList.toggle("active", x === b));
      const panel = bar.closest(".panel");
      panel.querySelectorAll(":scope > .group-sub").forEach((x) => x.classList.toggle("active", x.id === `sub-${b.dataset.sub}`));
    });
  };
  ["convertSubtabs", "feeSubtabs", "toolsSubtabs"].forEach(bindGroupSubtabs);

  // لوگو = خانه: از هر جای سایت (حتی داخل بازی/یادداشت/تنظیمات) به تقویم برمی‌گردد
  $("brandHome").addEventListener("click", () => {
    document.querySelectorAll("dialog[open]").forEach((d) => d.close());
    switchTab("calendar");
    window.scrollTo({ top: 0, behavior: "smooth" });
    $("brandHome").blur();
  });

  // ناوبری ماه
  $("btnPrev").addEventListener("click", () => shiftMonth(-1));  $("pickMonth").addEventListener("change", (e) => jumpTo(state.y, parseInt(e.target.value, 10)));
  $("pickYear").addEventListener("change", (e) => jumpTo(parseInt(e.target.value, 10), state.m));

  $("btnNext").addEventListener("click", () => shiftMonth(1));
  $("btnToday").addEventListener("click", goToday);

  // انتخاب روز
  $("calendar").addEventListener("click", (e) => {
    const day = e.target.closest(".day");
    if (day) selectJdn(parseInt(day.dataset.jdn, 10), { navigate: false });
  });

  // رخدادهای ماه → انتخابِ آن روز
  $("monthEventsList").addEventListener("click", (e) => {
    const row = e.target.closest(".me-row");
    if (row) selectJdn(parseInt(row.dataset.jdn, 10), { navigate: false });
  });

  // صفحه‌کلید
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT" || e.target.tagName === "TEXTAREA") return;
    if (!$("tab-calendar").classList.contains("active")) return;
    if (e.key === "ArrowRight") shiftMonth(state.lang === "fa" ? 1 : -1);
    if (e.key === "ArrowLeft") shiftMonth(state.lang === "fa" ? -1 : 1);
    if (e.key === "t" || e.key === "T") goToday();
  });

  // لمس: کشیدن برای تغییر ماه
  let touchX = null;
  $("calendar").addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  $("calendar").addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 60) {
      const rtl = state.lang === "fa";
      const forward = rtl ? dx < 0 : dx > 0;
      shiftMonth(forward ? 1 : -1);
    }
    touchX = null;
  }, { passive: true });

  // تغییر تقویم اصلی
  $("calSwitch").addEventListener("click", (e) => {
    const chip = e.target.closest(".cal-chip");
    if (!chip) return;
    state.calLock = true;   // v0.9: انتخابِ دستی — دیگر دنبالِ زبان نرو
    try { localStorage.setItem("anytool.calLock", "1"); } catch {}
    state.cal = chip.dataset.cal;
    save("cal", state.cal);
    document.querySelectorAll(".cal-chip").forEach((c) => c.classList.toggle("active", c === chip));
    const key = state.cal === "greg" ? "greg" : state.cal === "hijri" ? "hijri" : "jalali";
    const cell = state.dayCell || state.today;
    state.y = cell[key].y;
    state.m = cell[key].m;
    renderMonth();
    renderDayPanel();
  });

  // کارتِ تصویریِ تاریخ (v1.1): بوم ۱۰۸۰×۱۳۵۰ با برندِ AnyTool
  $("btnShare").addEventListener("click", async () => {
    const cell = state.dayCell;
    if (!cell) return;
    await drawShareCard(cell);
    $("shareDlg").showModal();
  });
  $("shareClose").addEventListener("click", () => $("shareDlg").close());
  $("shareCopyLink").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#d=${state.selectedJdn}`;
    try {
      await navigator.clipboard.writeText(url);
      toast(L("shareCopied"));
    } catch {}
  });
  $("shareDownload").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = $("shareCanvas").toDataURL("image/png");
    a.download = `anytool-${cellFileName(state.dayCell)}.png`;
    a.click();
  });
  $("shareSend").addEventListener("click", async () => {
    const cell = state.dayCell;
    const text = state.lang === "fa" ? cell.titleFa : cell.titleEn;
    const url = `${location.origin}${location.pathname}#d=${state.selectedJdn}`;
    try {
      const blob = await new Promise((res) => $("shareCanvas").toBlob(res, "image/png"));
      const file = new File([blob], `anytool-${cellFileName(cell)}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "AnyTool", text, url });
      } else if (navigator.share) {
        await navigator.share({ title: "AnyTool", text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast(L("shareTextCopied"));
      }
    } catch {}
  });

  // تبدیل
  $("btnConvert").addEventListener("click", doConvert);
  $("btnDiff").addEventListener("click", doDiff);
  ["convY", "convM", "convD"].forEach((id) => $(id).addEventListener("keydown", (e) => e.key === "Enter" && doConvert()));

  // اوقات شرعی
  $("prayerCity").addEventListener("change", (e) => {
    state.cityId = e.target.value;
    state.gps = null;
    save("city", state.cityId);
    save("gps", null);
    renderPrayer();
    renderQibla();
  });
  $("btnGps").addEventListener("click", () => {
    if (!navigator.geolocation) return toast(L("geolocationError"));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.gps = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          tz: -new Date().getTimezoneOffset() / 60,
        };
        save("gps", state.gps);
        renderPrayer();
        renderQibla();
        toast("GPS ✓");
      },
      () => toast(L("geolocationError"))
    );
  });

  // جست‌وجو
  $("searchInput").addEventListener("input", doSearch);

  // زبان و تم
  $("btnLang").addEventListener("click", () => {
    state.lang = state.lang === "fa" ? "en" : "fa";
    save("lang", state.lang);
    syncCalWithLang();
    applyLang();
    fillCitySelect();
    renderAll();
  });
  $("btnTheme").addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme;
    state.theme = cur === "dark" ? "light" : "dark";
    save("theme", state.theme);
    applyTheme();
  });

  // تنظیمات
  $("btnSettings").addEventListener("click", () => {
    $("setLang").value = state.lang;
    $("setTheme").value = state.theme;
    $("setCal").value = state.cal;
    $("setOffset").value = String(state.hijriOffset);
    $("setConvention").value = state.convention;
    $("settingsDlg").showModal();
  });
  $("settingsDlg").addEventListener("close", () => {
    const lang = $("setLang").value;
    const theme = $("setTheme").value;
    let cal = $("setCal").value;
    const offset = parseInt($("setOffset").value, 10);
    const conv = $("setConvention").value;
    const prevLang = state.lang;
    const changed = lang !== state.lang || cal !== state.cal || offset !== state.hijriOffset;
    // v0.9: اگر فقط زبان عوض شد و کاربر تقویم را دستی قفل نکرده، تقویم دنبالِ زبان برود
    if (lang !== prevLang && !state.calLock && $("setCal").value === (prevLang === "en" ? "greg" : "jalali")) {
      cal = lang === "en" ? "greg" : "jalali";
    }
    state.lang = lang; state.theme = theme; state.cal = cal; state.hijriOffset = offset; state.convention = conv;
    save("lang", lang); save("theme", theme); save("cal", cal);
    save("hijriOffset", offset); save("convention", conv);
    applyTheme();
    applyLang();
    fillCitySelect();
    document.querySelectorAll(".cal-chip").forEach((c) => c.classList.toggle("active", c.dataset.cal === state.cal));
    if (changed) {
      const key = cal === "greg" ? "greg" : cal === "hijri" ? "hijri" : "jalali";
      const cell = state.dayCell || state.today;
      state.y = cell[key].y;
      state.m = cell[key].m;
    }
    renderAll();
  });

  // زیرتب‌های اوقات شرعی / قبله
  $("prayerSubtabs").addEventListener("click", (e) => {
    const b = e.target.closest(".prayer-subtab");
    if (!b) return;
    document.querySelectorAll("#prayerSubtabs .prayer-subtab").forEach((x) => x.classList.toggle("active", x === b));
    document.querySelectorAll("#tab-prayer .prayer-sub").forEach((x) => x.classList.toggle("active", x.id === `sub-${b.dataset.sub}`));
  });

  // ارقامِ زندهٔ ورودی‌های تبدیل تاریخ (فارسی در فارسی، لاتین در انگلیسی)
  const liveDigits = (el) => {
    el.addEventListener("input", () => {
      const raw = enDigits(el.value).replace(/[^\d/]/g, "");
      const pos = el.value.length; // ساده: انتهای ورودی
      el.value = raw ? D(raw) : "";
    });
  };
  ["convY", "convM", "convD", "diffA", "diffB"].forEach((id) => liveDigits($(id)));

  // v1.2: دکمهٔ 📅 — انتخابِ تاریخ شمسی از رویِ تقویمِ باز‌شو
  const parseJalaliInput = (str) => {
    const p = enDigits(String(str)).trim().split(/[\/\-.]/).map((x) => parseInt(x, 10));
    if (p.length !== 3 || p.some((x) => !Number.isFinite(x))) return null;
    const [y, m, d] = p;
    if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1) return null;
    return { y, m, d };
  };
  const pickFor = (btnId, inputId, after) => {
    const b = $(btnId);
    if (!b) return;
    b.addEventListener("click", () => {
      const input = $(inputId);
      openDatePicker({
        value: parseJalaliInput(input.value),
        title: input.closest(".field")?.querySelector("label")?.textContent || "",
        onPick: (cell) => {
          input.value = D(`${cell.jalali.y}/${String(cell.jalali.m).padStart(2, "0")}/${String(cell.jalali.d).padStart(2, "0")}`);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          if (after) after();
        },
      });
    });
  };
  pickFor("ageBirthCal", "ageBirth", () => $("btnAge").click());
  pickFor("ageToCal", "ageTo", () => $("btnAge").click());
  pickFor("diffACal", "diffA", () => $("btnDiff").click());
  pickFor("diffBCal", "diffB", () => $("btnDiff").click());
  pickFor("noteDateCal", "noteDateInput");

  // پیش‌پرکردنِ تبدیل با تاریخِ امروزِ تقویمِ فعال
  const prefillConvert = () => {
    const cell = state.dayCell || state.today;
    const key = $("convCal").value === "greg" ? "greg" : $("convCal").value === "hijri" ? "hijri" : "jalali";
    $("convY").value = D(cell[key].y);
    $("convM").value = D(cell[key].m);
    $("convD").value = D(cell[key].d);
  };
  prefillConvert();
  doConvert();
  $("convCal").addEventListener("change", () => {
    prefillConvert();
    doConvert();
  });

  // تغییرِ یادداشت‌ها → نقطه‌های تقویم
  document.addEventListener("anytool:notes", () => renderMonth());

  // hash
  window.addEventListener("hashchange", () => {
    const h = new URLSearchParams(location.hash.replace(/^#/, ""));
    const jdn = parseInt(h.get("d"), 10);
    if (Number.isFinite(jdn) && jdn !== state.selectedJdn) selectJdn(jdn);
  });
}

boot();
