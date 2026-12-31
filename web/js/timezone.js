// ═══ AnyTool — تبدیل ساعت (منطقهٔ زمانی) v1.2 ═══
// مبدلِ ساعتِ بینِ منطقه‌های زمانیِ دنیا با پشتیبانیِ کاملِ ساعتِ تابستانی (DST)
// به سبکِ keyeh.app/tools/timezone-converter ولی یکپارچه با AnyTool:
// انتخابِ مبدا/مقصد، ساعت و تاریخ، ±۳۰ دقیقه، جابه‌جایی، اختلافِ دو منطقه،
// لینکِ اشتراک‌گذاری و سوال‌های رایج.
// کاملاً آفلاین — همهٔ محاسبات با Intl API خودِ مرورگر.
// v1.2: ارقامِ فارسی در ورودیِ ساعت پذیرفته می‌شوند؛ DST در لحظهٔ واقعیِ ورودی
// سنجیده می‌شود (نه نیمه‌شبِ UTC) و تاریخ از تقویمِ باز‌شویِ شمسی انتخاب می‌شود.

import { L, getLang, D, enDigits } from "./i18n.js";
import { openDatePicker } from "./date-picker.js";

const $ = (id) => document.getElementById(id);

/* ─── منطقه‌های زمانی ───
   utcOffset: اختلافِ استاندارد (زمستانی) با UTC
   dst: اگر منطقه ساعتِ تابستانی دارد، تابعِ بازهٔ سالِ جاری (ماهِ شروع/پایانِ ISO) */

const ZONES = [
  { id: "tehran",  city: { fa: "تهران", en: "Tehran" },        country: { fa: "ایران", en: "Iran" },           abbr: "IRST", tz: "Asia/Tehran",       utc: 3.5,  dst: null },
  { id: "los",     city: { fa: "لس‌آنجلس", en: "Los Angeles" }, country: { fa: "آمریکا (غرب)", en: "US West" }, abbr: "PST",  tz: "America/Los_Angeles", utc: -8, dst: { mar2: true, nov1: true, amount: 1 } },
  { id: "denver",  city: { fa: "دنور", en: "Denver" },          country: { fa: "آمریکا (کوهستانی)", en: "US Mountain" }, abbr: "MST", tz: "America/Denver", utc: -7, dst: { mar2: true, nov1: true, amount: 1 } },
  { id: "chicago", city: { fa: "شیکاگو", en: "Chicago" },       country: { fa: "آمریکا (مرکز)", en: "US Central" }, abbr: "CST", tz: "America/Chicago", utc: -6, dst: { mar2: true, nov1: true, amount: 1 } },
  { id: "ny",      city: { fa: "نیویورک", en: "New York" },     country: { fa: "آمریکا (شرق)", en: "US East" },  abbr: "EST",  tz: "America/New_York", utc: -5, dst: { mar2: true, nov1: true, amount: 1 } },
  { id: "toronto", city: { fa: "تورنتو", en: "Toronto" },       country: { fa: "کانادا", en: "Canada" },          abbr: "EST",  tz: "America/Toronto", utc: -5, dst: { mar2: true, nov1: true, amount: 1 } },
  { id: "vancouver", city: { fa: "ونکوور", en: "Vancouver" },   country: { fa: "کانادا (غرب)", en: "Canada West" }, abbr: "PST", tz: "America/Vancouver", utc: -8, dst: { mar2: true, nov1: true, amount: 1 } },
  { id: "saopaulo", city: { fa: "سائوپائولو", en: "São Paulo" }, country: { fa: "برزیل", en: "Brazil" },        abbr: "BRT",  tz: "America/Sao_Paulo", utc: -3, dst: null },
  { id: "london",  city: { fa: "لندن", en: "London" },          country: { fa: "انگلیس", en: "UK" },              abbr: "GMT",  tz: "Europe/London",   utc: 0,  dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "greenwich", city: { fa: "گرینویچ", en: "Greenwich" },  country: { fa: "UTC", en: "UTC" },                abbr: "GMT",  tz: "UTC",             utc: 0,  dst: null },
  { id: "berlin",  city: { fa: "برلین", en: "Berlin" },         country: { fa: "آلمان", en: "Germany" },          abbr: "CET",  tz: "Europe/Berlin",   utc: 1,  dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "paris",   city: { fa: "پاریس", en: "Paris" },          country: { fa: "فرانسه", en: "France" },          abbr: "CET",  tz: "Europe/Paris",    utc: 1,  dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "amsterdam", city: { fa: "آمستردام", en: "Amsterdam" }, country: { fa: "هلند", en: "Netherlands" },       abbr: "CET",  tz: "Europe/Amsterdam", utc: 1, dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "rome",    city: { fa: "رم", en: "Rome" },              country: { fa: "ایتالیا", en: "Italy" },          abbr: "CET",  tz: "Europe/Rome",     utc: 1,  dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "madrid",  city: { fa: "مادرید", en: "Madrid" },        country: { fa: "اسپانیا", en: "Spain" },          abbr: "CET",  tz: "Europe/Madrid",   utc: 1,  dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "stockholm", city: { fa: "استکهلم", en: "Stockholm" },  country: { fa: "سوئد", en: "Sweden" },            abbr: "CET",  tz: "Europe/Stockholm", utc: 1, dst: { marLast: true, octLast: true, amount: 1 } },
  { id: "istanbul", city: { fa: "استانبول", en: "Istanbul" },   country: { fa: "ترکیه", en: "Türkiye" },          abbr: "TRT",  tz: "Europe/Istanbul", utc: 3,  dst: null },
  { id: "moscow",  city: { fa: "مسکو", en: "Moscow" },          country: { fa: "روسیه", en: "Russia" },           abbr: "MSK",  tz: "Europe/Moscow",   utc: 3,  dst: null },
  { id: "dubai",   city: { fa: "دبی", en: "Dubai" },            country: { fa: "امارات", en: "UAE" },             abbr: "GST",  tz: "Asia/Dubai",      utc: 4,  dst: null },
  { id: "doha",    city: { fa: "دوحه", en: "Doha" },            country: { fa: "قطر", en: "Qatar" },              abbr: "AST",  tz: "Asia/Qatar",      utc: 3,  dst: null },
  { id: "riyadh",  city: { fa: "ریاض", en: "Riyadh" },          country: { fa: "عربستان", en: "Saudi Arabia" },   abbr: "AST",  tz: "Asia/Riyadh",    utc: 3,  dst: null },
  { id: "baghdad", city: { fa: "بغداد", en: "Baghdad" },        country: { fa: "عراق", en: "Iraq" },              abbr: "AST",  tz: "Asia/Baghdad",    utc: 3,  dst: null },
  { id: "yerevan", city: { fa: "ایروان", en: "Yerevan" },       country: { fa: "ارمنستان", en: "Armenia" },       abbr: "AMT",  tz: "Asia/Yerevan",    utc: 4,  dst: null },
  { id: "tbilisi", city: { fa: "تفلیس", en: "Tbilisi" },        country: { fa: "گرجستان", en: "Georgia" },        abbr: "GET",  tz: "Asia/Tbilisi",    utc: 4,  dst: null },
  { id: "baku",    city: { fa: "باکو", en: "Baku" },            country: { fa: "آذربایجان", en: "Azerbaijan" },   abbr: "AZT",  tz: "Asia/Baku",       utc: 4,  dst: null },
  { id: "kabul",   city: { fa: "کابل", en: "Kabul" },           country: { fa: "افغانستان", en: "Afghanistan" },  abbr: "AFT",  tz: "Asia/Kabul",      utc: 4.5, dst: null },
  { id: "karachi", city: { fa: "کراچی", en: "Karachi" },        country: { fa: "پاکستان", en: "Pakistan" },       abbr: "PKT",  tz: "Asia/Karachi",    utc: 5,  dst: null },
  { id: "delhi",   city: { fa: "دهلی", en: "Delhi" },           country: { fa: "هند", en: "India" },              abbr: "IST",  tz: "Asia/Kolkata",    utc: 5.5, dst: null },
  { id: "kl",      city: { fa: "کوالالامپور", en: "Kuala Lumpur" }, country: { fa: "مالزی", en: "Malaysia" },     abbr: "MYT",  tz: "Asia/Kuala_Lumpur", utc: 8, dst: null },
  { id: "beijing", city: { fa: "پکن", en: "Beijing" },          country: { fa: "چین", en: "China" },              abbr: "CST",  tz: "Asia/Shanghai",   utc: 8,  dst: null },
  { id: "seoul",   city: { fa: "سئول", en: "Seoul" },           country: { fa: "کره جنوبی", en: "South Korea" },  abbr: "KST",  tz: "Asia/Seoul",      utc: 9,  dst: null },
  { id: "tokyo",   city: { fa: "توکیو", en: "Tokyo" },          country: { fa: "ژاپن", en: "Japan" },             abbr: "JST",  tz: "Asia/Tokyo",      utc: 9,  dst: null },
  { id: "sydney",  city: { fa: "سیدنی", en: "Sydney" },         country: { fa: "استرالیا", en: "Australia" },     abbr: "AEDT", tz: "Australia/Sydney", utc: 10, dst: { oct1: true, apr1: true, amount: 1 } },
  { id: "auckland", city: { fa: "اوکلند", en: "Auckland" },     country: { fa: "نیوزیلند", en: "New Zealand" },   abbr: "NZDT", tz: "Pacific/Auckland", utc: 12, dst: { sepLast: true, apr1: true, amount: 1 } },
];

const zoneById = (id) => ZONES.find((z) => z.id === id) || ZONES[0];
const pick = (o) => (getLang() === "fa" ? o.fa : o.en);

/* ─── ابزارِ تاریخ ─── */

const FA = (n) => D(String(n));   // ارقامِ زبانِ جاری

function offsetStr(h) {
  const sign = h < 0 ? "−" : "+";
  const ah = Math.abs(h);
  const hh = Math.floor(ah);
  const mm = Math.round((ah - hh) * 60);
  return `${sign}${FA(hh)}${mm ? ":" + FA(String(mm).padStart(2, "0")) : ""}`;
}

/** اختلافِ واقعیِ منطقه با UTC در یک لحظهٔ مشخص (با احتسابِ DST) — از Intl خودِ مرورگر */
function realOffsetMinutes(tzName, date) {
  try {
    const dtf = new Intl.DateTimeFormat("en-US", { timeZone: tzName, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const parts = dtf.formatToParts(date).reduce((a, p) => ((a[p.type] = p.value), a), {});
    const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
    return Math.round((asUTC - Math.floor(date.getTime() / 1000) * 1000) / 60000);
  } catch { return Math.round(zoneById(ZONES.find((z) => z.tz === tzName)?.id || "tehran").utc * 60); }
}

/** آیا در این لحظه DST فعال است؟ */
function isDst(z, date) {
  if (!z.dst) return false;
  const jan = new Date(date.getFullYear(), 0, 1);
  const jul = new Date(date.getFullYear(), 6, 1);
  const winter = realOffsetMinutes(z.tz, jan);
  const summer = realOffsetMinutes(z.tz, jul);
  return realOffsetMinutes(z.tz, date) === Math.max(winter, summer) && winter !== summer;
}

/* ─── وضعیت ─── */

let fromZone = "los";
let toZone = "tehran";
let timeStr = "22:00";
let dateISO = "";   // "" = امروز

function todayISO() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

/** ISO میلادی → {y, m, d} شمسی — برای بازکردنِ انتخابگر روی تاریخِ ذخیره‌شده */
function gregISOToJalali(iso) {
  try {
    const [gy, gm, gd] = iso.split("-").map(Number);
    const parts = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
      timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric",
    }).formatToParts(new Date(Date.UTC(gy, gm - 1, gd)));
    const o = {};
    for (const p of parts) o[p.type] = p.value;
    const y = parseInt(o.year, 10), m = parseInt(o.month, 10), d = parseInt(o.day, 10);
    return Number.isFinite(y) && Number.isFinite(m) && Number.isFinite(d) ? { y, m, d } : null;
  } catch { return null; }
}

function currentToZone() { return zoneById(toZone); }
function currentFromZone() { return zoneById(fromZone); }

/* ─── رندر ─── */

function zoneLabel(z) {
  const c = getLang() === "fa" ? "، " : ", ";
  return `${pick(z.city)} · ${pick(z.country)}${c}${z.abbr} (UTC${offsetStr(z.utc)})`;
}

function render() {
  const lang = getLang();
  const fz = currentFromZone(), tz = currentToZone();

  // عنوان
  $("tzTitle").textContent = L("tzTitle");

  // گزینه‌ها
  const opts = ZONES.map((z) =>
    `<option value="${z.id}"${z.id === fromZone ? " selected" : ""}>${pick(z.city)}${getLang() === "fa" ? "، " : ", "}${pick(z.country)} (${z.abbr} UTC${offsetStr(z.utc)})</option>`).join("");
  $("tzFromSel").innerHTML = opts;
  $("tzToSel").innerHTML = ZONES.map((z) =>
    `<option value="${z.id}"${z.id === toZone ? " selected" : ""}>${pick(z.city)}${getLang() === "fa" ? "، " : ", "}${pick(z.country)} (${z.abbr} UTC${offsetStr(z.utc)})</option>`).join("");

  // ساعت و تاریخ
  $("tzTimeLabel").textContent = L("tzTime");
  const [h, m] = timeStr.split(":").map(Number);
  $("tzHour").value = FA(String(h).padStart(2, "0"));
  $("tzMinute").value = FA(String(m).padStart(2, "0"));
  const today = todayISO();
  const shownDate = dateISO || today;
  const [sy, sm, sd] = shownDate.split("-").map(Number);
  const jd = new Date(Date.UTC(sy, sm - 1, sd));
  const wd = new Intl.DateTimeFormat(lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(jd);
  $("tzDateBtn").textContent = (dateISO || today) === today && !dateISO ? `${L("tzToday")}، ${wd}` : wd;

  // محاسبه: مبدا → UTC → مقصد — v1.2: اختلاف‌ها در «لحظهٔ واقعیِ» ورودی سنجیده می‌شوند
  // (نه نیمه‌شبِ UTC روز) تا در روزهای جابه‌جاییِ ساعتِ تابستانی هم دقیق باشد.
  const naive = Date.UTC(sy, sm - 1, sd, h, m);
  let fromOffset = realOffsetMinutes(fz.tz, new Date(naive));
  let asUTC = naive - fromOffset * 60000;
  fromOffset = realOffsetMinutes(fz.tz, new Date(asUTC)); // پالایشِ دوم در لحظهٔ واقعی
  asUTC = naive - fromOffset * 60000;
  const toOffset = realOffsetMinutes(tz.tz, new Date(asUTC));
  const dstFrom = isDst(fz, new Date(asUTC));
  const dstTo = isDst(tz, new Date(asUTC));

  const fmtHM = (d) => {
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    return `${FA(hh)}:${FA(mm)}`;
  };
  const out = new Date(asUTC + toOffset * 60000);
  $("tzResultTime").textContent = fmtHM(out);

  // تاریخِ مقصد (شمسی برای فارسی، میلادی برای انگلیسی) — v0.8: ترتیبِ طبیعیِ جملهٔ فارسی
  const faDate = (d, withYear) => {
    if (lang !== "fa") {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: withYear ? "numeric" : undefined,
      }).format(d);
    }
    const wd = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", weekday: "long" }).format(d);
    const dm = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", day: "numeric", month: "long" }).format(d);
    const yy = withYear ? " " + new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "UTC", year: "numeric" }).format(d) : "";
    return `${wd} ${dm}${yy}`;
  };
  const outDate = faDate(out, true);
  const inDate = faDate(new Date(Date.UTC(sy, sm - 1, sd, h, m)), false);
  $("tzInDate").textContent = `${L("tzSourceDate")}: ${inDate}${dstFrom ? " (" + L("tzDST") + ")" : ""}`;
  $("tzOutDate").textContent = `${L("tzTargetDate")}: ${outDate}${dstTo ? " (" + L("tzDST") + ")" : ""}`;

  // جملهٔ اختلاف — v0.8: جهتِ درست (مقصد نسبت به مبدا)
  const diffH = (toOffset - fromOffset) / 60;
  const ahead = diffH > 0;
  const ad = Math.abs(diffH);
  const hrs = Math.floor(ad);
  const mins = Math.round((ad - hrs) * 60);
  let diffTxt = "";
  if (ad === 0) diffTxt = L("tzSameZone");
  else {
    const parts = [];
    if (hrs) parts.push(`${FA(hrs)} ${L("tzHourUnit")}`);
    if (mins) parts.push(`${FA(mins)} ${L("tzMinuteUnit")}`);
    diffTxt = L("tzDiffSentence", {
      from: pick(fz.city),                    // «{from} … {dir} از {to}»
      to: pick(tz.city),
      n: parts.join(" و "),
      dir: ahead ? L("tzAheadOf") : L("tzBehindOf"),
    });
  }
  $("tzDiffNote").textContent = diffTxt;

  // برچسب‌های مبدا/مقصد
  const cl = getLang() === "fa" ? "، " : ", ";
  $("tzFromLbl").textContent = `${L("tzFrom")}${cl}${pick(fz.city)} (${fz.abbr}${dstFrom ? " · " + L("tzDST") : ""})`;
  $("tzToLbl").textContent = `${L("tzTo")}${cl}${pick(tz.city)} (${tz.abbr}${dstTo ? " · " + L("tzDST") : ""})`;

  // سوال‌های رایج
  renderFaq(fz, tz);
}

/* ─── سوال‌های رایج ─── */

function renderFaq(fz, tz) {
  const qs = $("tzFaq");
  if (!qs) return;
  const mk = (q, a) => `
    <details class="tz-faq-item">
      <summary>${q}</summary>
      <p>${a}</p>
    </details>`;
  const now = new Date();
  const toOff = realOffsetMinutes(tz.tz, now);
  const fromOff = realOffsetMinutes(fz.tz, now);
  const diffTehran = (toOff - realOffsetMinutes("Asia/Tehran", now)) / 60;
  const diffFrom = (toOff - fromOff) / 60;
  const absDiffT = Math.abs(diffTehran);
  qs.innerHTML =
    mk(L("tzFaq1Q"), L("tzFaq1A", { n: `${FA(Math.floor(absDiffT))}${absDiffT % 1 ? "٫۵" : ""} ${absDiffT >= 1 ? L("tzHourUnit") : ""}`, dir: diffTehran >= 0 ? L("tzAhead") : L("tzBehind") })) +
    mk(L("tzFaq2Q"), L("tzFaq2A")) +
    mk(L("tzFaq3Q"), L("tzFaq3A", { n: FA(3.5) })) +
    mk(L("tzFaq4Q"), L("tzFaq4A", { from: pick(fz.city), to: pick(tz.city), n: FA(Math.abs(diffFrom)) }));
}

/* ─── رویدادها ─── */

export function initTimeZone() {
  $("tzFromSel").addEventListener("change", (e) => { fromZone = e.target.value; render(); });
  $("tzToSel").addEventListener("change", (e) => { toZone = e.target.value; render(); });
  $("tzSwap").addEventListener("click", () => { [fromZone, toZone] = [toZone, fromZone]; render(); });

  // v1.2: ورودیِ ساعت — ارقامِ فارسی/عربی/لاتین همه پذیرفته می‌شوند
  // (قبلاً \d فقط لاتین را می‌گرفت و تایپِ فارسی، ساعت را صفر می‌کرد)
  const parseHM = (raw, max) => {
    const digits = enDigits(String(raw)).replace(/[^\d]/g, "");
    if (!digits) return null;
    const take = digits.length > 2 ? digits.slice(-2) : digits; // بیش از دو رقم → دو رقمِ آخر
    return Math.min(max, parseInt(take, 10));
  };
  $("tzHour").addEventListener("input", (e) => {
    const h = parseHM(e.target.value, 23);
    if (h === null) return;
    timeStr = `${String(h).padStart(2, "0")}:${timeStr.split(":")[1]}`;
    render();
  });
  $("tzMinute").addEventListener("input", (e) => {
    const m = parseHM(e.target.value, 59);
    if (m === null) return;
    timeStr = `${timeStr.split(":")[0]}:${String(m).padStart(2, "0")}`;
    render();
  });
  // با فوکوس، عدد انتخاب می‌شود تا تایپِ تازه، مقدارِ قبلی را جایگزین کند
  ["tzHour", "tzMinute"].forEach((id) => $(id).addEventListener("focus", (e) => e.target.select()));

  $("tzMinus30").addEventListener("click", () => shiftMinutes(-30));
  $("tzPlus30").addEventListener("click", () => shiftMinutes(30));

  // v1.2: انتخابِ تاریخ از تقویمِ باز‌شو (شمسی) — به‌جای prompt میلادی
  $("tzDateBtn").addEventListener("click", () => {
    openDatePicker({
      value: dateISO ? gregISOToJalali(dateISO) : null,
      title: L("tzDateTitle"),
      onPick: (cell) => {
        const iso = `${cell.greg.y}-${String(cell.greg.m).padStart(2, "0")}-${String(cell.greg.d).padStart(2, "0")}`;
        dateISO = iso === todayISO() ? "" : iso; // انتخابِ امروز = برگشت به حالتِ «امروز»
        render();
      },
    });
  });

  $("tzCopy").addEventListener("click", async () => {
    const url = new URL(location.href);
    url.hash = `#tz/${fromZone}/${toZone}/${timeStr.replace(":", "-")}${dateISO ? "/" + dateISO : ""}`;
    const b = $("tzCopy");
    const old = b.textContent;
    const done = () => {
      b.textContent = "✓ " + L("tzCopied");
      setTimeout(() => (b.textContent = old), 1600);
    };
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url.toString());
      } else {
        const ta = document.createElement("textarea");
        ta.value = url.toString();
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      done();
    } catch { done(); }
  });

  // لینکِ اشتراک از URL
  const h = location.hash.match(/^#tz\/([\w-]+)\/([\w-]+)\/(\d{1,2})-(\d{1,2})(?:\/(\d{4}-\d{2}-\d{2}))?$/);
  if (h) {
    if (ZONES.some((z) => z.id === h[1])) fromZone = h[1];
    if (ZONES.some((z) => z.id === h[2])) toZone = h[2];
    timeStr = `${h[3].padStart(2, "0")}:${h[4].padStart(2, "0")}`;
    if (h[5]) dateISO = h[5];
  }

  document.addEventListener("anytool:lang", render);
  render();
}

function shiftMinutes(delta) {
  const [h, m] = timeStr.split(":").map(Number);
  let total = (h * 60 + m + delta + 1440) % 1440;
  if (delta < 0 && total % 30 !== 0) total = Math.floor(total / 30) * 30;
  timeStr = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
  render();
}
