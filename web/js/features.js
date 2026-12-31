// ═══ AnyTool v1.2 — صفحهٔ «امکانات»: راهنمای تصویریِ همهٔ ابزارها ═══
// هر ابزار یک کارت با تصویرسازیِ SVG (هم‌تم با تمِ سایت، بدونِ فایلِ بیرونی)،
// توضیح، برچسب‌های زیرابزار و دکمهٔ رفتنِ مستقیم دارد.
// برچسب‌ها و دکمه‌ها از طریقِ ctx.go(tab, sub) به همان ابزار می‌روند.

import { L, D, getLang } from "./i18n.js";

const $ = (id) => document.getElementById(id);

/* ═══════════ تصویرسازی‌های SVG ═══════════
   همه با متغیرهای CSS سایت — تمِ تیره/روشن خودکار. */

function svgCalendar() {
  const fa = getLang() === "fa";
  const label = new Intl.DateTimeFormat(fa ? "fa-IR-u-ca-persian" : "en-u-ca-persian", { month: "long", year: "numeric" }).format(new Date());
  let cells = "";
  for (let i = 0; i < 7 * 3; i++) {
    const r = Math.floor(i / 7), c = i % 7;
    const x = 34 + c * 36, y = 76 + r * 26;
    const isSel = i === 9, isToday = i === 16;
    const isFri = c === 6;
    let fill = "var(--surface)", stroke = "var(--line)";
    if (isSel) { fill = "var(--accent)"; stroke = "var(--accent)"; }
    if (isToday) { fill = "var(--primary)"; stroke = "var(--primary)"; }
    cells += `<rect x="${x}" y="${y}" width="30" height="21" rx="6" fill="${fill}" stroke="${stroke}"/>`;
    const tcol = isSel || isToday ? "var(--primary-ink)" : isFri ? "var(--friday)" : "var(--muted)";
    cells += `<text x="${x + 15}" y="${y + 14.5}" text-anchor="middle" font-size="10.5" fill="${tcol}">${D(2 + i)}</text>`;
  }
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <rect x="20" y="12" width="280" height="144" rx="14" fill="var(--surface-2)" stroke="var(--line)"/>
    <path d="M20 26 a14 14 0 0 1 14 -14 h252 a14 14 0 0 1 14 14 v18 h-280 Z" fill="var(--primary)"/>
    <circle cx="40" cy="28" r="3.5" fill="var(--primary-ink)" opacity=".5"/>
    <circle cx="52" cy="28" r="3.5" fill="var(--primary-ink)" opacity=".85"/>
    <text x="284" y="33" text-anchor="end" font-size="12.5" font-weight="bold" fill="var(--primary-ink)">${label}</text>
    ${cells}
  </svg>`;
}

function svgConvert() {
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <rect x="18" y="34" width="122" height="62" rx="12" fill="var(--surface-2)" stroke="var(--line)"/>
    <text x="79" y="58" text-anchor="middle" font-size="9.5" fill="var(--muted)">${getLang() === "fa" ? "هجری شمسی" : "Solar Hijri"}</text>
    <text x="79" y="82" text-anchor="middle" font-size="17" font-weight="bold" fill="var(--text)">۱۴۰۵/۱۰/۱۰</text>
    <path d="M146 65 h28 m-9 -8 l9 8 l-9 8" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="180" y="34" width="122" height="62" rx="12" fill="var(--surface-2)" stroke="var(--accent)"/>
    <text x="241" y="58" text-anchor="middle" font-size="9.5" fill="var(--muted)">${getLang() === "fa" ? "میلادی" : "Gregorian"}</text>
    <text x="241" y="82" text-anchor="middle" font-size="17" font-weight="bold" fill="var(--accent)">2026/12/31</text>
    <rect x="34" y="114" width="252" height="32" rx="16" fill="var(--surface-2)" stroke="var(--line)"/>
    <circle cx="54" cy="130" r="7.5" fill="none" stroke="var(--primary)" stroke-width="2"/>
    <path d="M54 126 v4.5 h4" stroke="var(--primary)" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <text x="160" y="134" text-anchor="middle" font-size="11" fill="var(--text)">${getLang() === "fa" ? "تهران ۲۲:۰۰ ⇄ نیویورک ۱۳:۳۰" : "Tehran 22:00 ⇄ New York 13:30"}</text>
  </svg>`;
}

function svgCalc() {
  let keys = "";
  const fa = getLang() === "fa";
  const labels = fa ? ["۷", "۸", "۹", "۴", "۵", "۶", "۱", "۲", "۳", "۰", "٫", "="] : ["7", "8", "9", "4", "5", "6", "1", "2", "3", "0", ".", "="];
  labels.forEach((l, i) => {
    const r = Math.floor(i / 3), c = i % 3;
    const x = 156 + c * 48, y = 58 + r * 27;
    const isEq = l === "=";
    keys += `<rect x="${x}" y="${y}" width="40" height="23" rx="7" fill="${isEq ? "var(--accent)" : "var(--surface-2)"}" stroke="var(--line)"/>`;
    keys += `<text x="${x + 20}" y="${y + 16}" text-anchor="middle" font-size="12" fill="${isEq ? "var(--surface)" : "var(--text)"}">${l}</text>`;
  });
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <rect x="18" y="14" width="284" height="140" rx="14" fill="var(--surface-2)" stroke="var(--line)"/>
    <rect x="32" y="26" width="256" height="22" rx="6" fill="var(--surface)" stroke="var(--line)"/>
    <text x="276" y="42" text-anchor="end" font-size="13" fill="var(--accent)">${fa ? "۲ × ۳٫۱۴ =" : "2 × 3.14 ="}</text>
    ${keys}
  </svg>`;
}

function svgFinance() {
  const fa = getLang() === "fa";
  let bars = "";
  const hs = [66, 54, 43, 33, 24];
  hs.forEach((h, i) => {
    bars += `<rect x="${206 + i * 19}" y="${128 - h}" width="12" height="${h}" rx="4" fill="${i === 0 ? "var(--primary)" : "var(--accent)"}" opacity="${(1 - i * 0.15).toFixed(2)}"/>`;
  });
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <rect x="24" y="36" width="158" height="80" rx="10" fill="var(--surface-2)" stroke="var(--primary)" stroke-width="1.5"/>
    <circle cx="103" cy="76" r="27" fill="none" stroke="var(--primary)" opacity=".4"/>
    <text x="103" y="72" text-anchor="middle" font-size="9.5" fill="var(--muted)">${fa ? "تومان" : "Toman"}</text>
    <text x="103" y="90" text-anchor="middle" font-size="15" font-weight="bold" fill="var(--primary)">${fa ? "۵٬۰۰۰٬۰۰۰" : "5,000,000"}</text>
    ${bars}
    <text x="235" y="146" text-anchor="middle" font-size="9.5" fill="var(--muted)">${fa ? "جدولِ اقساط" : "installments"}</text>
    <circle cx="58" cy="138" r="10" fill="var(--surface-2)" stroke="var(--line)"/>
    <circle cx="82" cy="140" r="8" fill="var(--surface-2)" stroke="var(--line)"/>
  </svg>`;
}

function svgPrayer() {
  const fa = getLang() === "fa";
  const rows = fa ? [
    ["var(--friday)", "اذانِ صبح", "۰۵:۴۱"],
    ["var(--primary)", "ظهر", "۱۲:۰۷"],
    ["var(--accent)", "مغرب", "۱۷:۱۸"],
    ["var(--muted)", "نیمه‌شب", "۲۳:۳۵"],
  ] : [
    ["var(--friday)", "Fajr", "05:41"],
    ["var(--primary)", "Dhuhr", "12:07"],
    ["var(--accent)", "Maghrib", "17:18"],
    ["var(--muted)", "Midnight", "23:35"],
  ];
  let list = "";
  rows.forEach(([color, label, time], i) => {
    const y = 40 + i * 30;
    list += `<circle cx="178" cy="${y}" r="5" fill="${color}"/>`;
    list += `<rect x="190" y="${y - 11}" width="112" height="22" rx="11" fill="var(--surface-2)" stroke="var(--line)"/>`;
    list += `<text x="200" y="${y + 4}" font-size="10" fill="var(--text)">${label}</text>`;
    list += `<text x="294" y="${y + 4}" text-anchor="end" font-size="11" font-weight="bold" fill="var(--muted)">${time}</text>`;
  });
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <path d="M18 126 Q 78 24 138 126" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 5"/>
    <circle cx="78" cy="50" r="15" fill="var(--primary)"/>
    <circle cx="78" cy="50" r="24" fill="none" stroke="var(--primary)" opacity=".3" stroke-width="2"/>
    <line x1="16" y1="126" x2="140" y2="126" stroke="var(--line)" stroke-width="2"/>
    <text x="78" y="148" text-anchor="middle" font-size="9.5" fill="var(--muted)">${fa ? "مسیرِ خورشید" : "sun path"}</text>
    ${list}
  </svg>`;
}

function svgLit() {
  const lines = (x) => {
    let s = "";
    for (let i = 0; i < 4; i++) s += `<line x1="${x}" y1="${60 + i * 15}" x2="${x + 64}" y2="${60 + i * 15}" stroke="var(--muted)" stroke-width="3" stroke-linecap="round" opacity="${(0.85 - i * 0.14).toFixed(2)}"/>`;
    return s;
  };
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <path d="M160 46 C 128 30, 88 32, 54 42 L 54 118 C 88 108, 128 106, 160 122 C 192 106, 232 108, 266 118 L 266 42 C 232 32, 192 30, 160 46 Z" fill="var(--surface-2)" stroke="var(--line)"/>
    <line x1="160" y1="46" x2="160" y2="122" stroke="var(--line)" stroke-width="2"/>
    ${lines(74)}
    ${lines(184)}
    <text x="160" y="148" text-anchor="middle" font-size="11" fill="var(--muted)">«بنی‌آدم اعضای یک پیکرند…»</text>
  </svg>`;
}

function svgGames() {
  let board = "";
  for (let i = 0; i < 9; i++) {
    const r = Math.floor(i / 3), c = i % 3;
    const x = 142 + c * 30, y = 44 + r * 30;
    board += `<rect x="${x}" y="${y}" width="26" height="26" rx="5" fill="${(r + c) % 2 ? "var(--surface-2)" : "var(--surface)"}" stroke="var(--line)"/>`;
  }
  board += `<path d="M152 50 h15 M159.5 42.5 v15" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>`;
  board += `<circle cx="188" cy="89" r="7" fill="none" stroke="var(--holiday)" stroke-width="3"/>`;
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <circle cx="70" cy="54" r="11" fill="var(--surface-2)" stroke="var(--primary)" stroke-width="2"/>
    <path d="M60 96 C 60 76, 64 68, 70 66 C 76 68, 80 76, 80 96 Z" fill="var(--surface-2)" stroke="var(--primary)" stroke-width="2"/>
    <rect x="52" y="96" width="36" height="8" rx="4" fill="var(--primary)"/>
    ${board}
    <rect x="238" y="86" width="42" height="42" rx="10" fill="var(--surface-2)" stroke="var(--line)"/>
    <circle cx="251" cy="99" r="3.6" fill="var(--text)"/><circle cx="267" cy="99" r="3.6" fill="var(--text)"/>
    <circle cx="259" cy="107" r="3.6" fill="var(--text)"/>
    <circle cx="251" cy="115" r="3.6" fill="var(--text)"/><circle cx="267" cy="115" r="3.6" fill="var(--text)"/>
    <text x="92" y="138" font-size="10" fill="var(--muted)">${getLang() === "fa" ? "شطرنج" : "Chess"}</text>
    <text x="176" y="142" font-size="10" fill="var(--muted)">${getLang() === "fa" ? "دوز" : "TTT"}</text>
    <text x="259" y="146" text-anchor="middle" font-size="10" fill="var(--muted)">${getLang() === "fa" ? "تخته‌نرد" : "Backgammon"}</text>
  </svg>`;
}

function svgWeather() {
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <circle cx="106" cy="64" r="24" fill="var(--primary)"/>
    <g stroke="var(--primary)" stroke-width="3" stroke-linecap="round">
      <line x1="106" y1="24" x2="106" y2="33"/><line x1="106" y1="95" x2="106" y2="104"/>
      <line x1="66" y1="64" x2="75" y2="64"/><line x1="137" y1="64" x2="146" y2="64"/>
      <line x1="78" y1="36" x2="84.5" y2="42.5"/><line x1="127.5" y1="85.5" x2="134" y2="92"/>
      <line x1="134" y1="36" x2="127.5" y2="42.5"/><line x1="84.5" y1="85.5" x2="78" y2="92"/>
    </g>
    <path d="M158 116 a20 20 0 0 1 5 -39 a27 27 0 0 1 52 -5 a19 19 0 0 1 9 44 Z" fill="var(--surface-2)" stroke="var(--line)"/>
    <g stroke="var(--accent)" stroke-width="3" stroke-linecap="round">
      <line x1="172" y1="126" x2="166" y2="144"/><line x1="196" y1="126" x2="190" y2="144"/><line x1="220" y1="126" x2="214" y2="144"/>
    </g>
    <text x="272" y="66" text-anchor="middle" font-size="21" font-weight="bold" fill="var(--text)">${getLang() === "fa" ? "۱۲°" : "12°"}</text>
    <text x="272" y="84" text-anchor="middle" font-size="10" fill="var(--muted)">${getLang() === "fa" ? "تهران" : "Tehran"}</text>
  </svg>`;
}

function svgNotes() {
  const note = (x, y, rot, color) => `<g transform="rotate(${rot} ${x + 44} ${y + 46})">
    <rect x="${x}" y="${y}" width="88" height="92" rx="4" fill="var(--surface-2)" stroke="var(--line)"/>
    <rect x="${x}" y="${y}" width="88" height="18" rx="4" fill="${color}" opacity=".5"/>
    <line x1="${x + 12}" y1="${y + 38}" x2="${x + 62}" y2="${y + 38}" stroke="var(--muted)" stroke-width="3" stroke-linecap="round"/>
    <line x1="${x + 12}" y1="${y + 54}" x2="${x + 54}" y2="${y + 54}" stroke="var(--muted)" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <line x1="${x + 12}" y1="${y + 70}" x2="${x + 58}" y2="${y + 70}" stroke="var(--muted)" stroke-width="3" stroke-linecap="round" opacity=".5"/>
  </g>`;
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    ${note(44, 32, -7, "var(--primary)")}
    ${note(130, 40, 3, "var(--accent)")}
    ${note(206, 30, 9, "var(--friday)")}
  </svg>`;
}

function svgTools() {
  let qr = "";
  const pattern = [
    [1, 1, 1, 0, 1, 1, 1],
    [1, 0, 1, 0, 1, 0, 1],
    [1, 1, 1, 0, 1, 1, 1],
    [0, 0, 0, 1, 0, 0, 0],
    [1, 1, 0, 1, 0, 1, 1],
    [0, 1, 1, 1, 1, 0, 1],
    [1, 0, 1, 0, 1, 1, 0],
  ];
  pattern.forEach((row, r) => row.forEach((v, c) => {
    if (v) qr += `<rect x="${212 + c * 11}" y="${44 + r * 11}" width="9" height="9" rx="2" fill="var(--text)"/>`;
  }));
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <circle cx="86" cy="66" r="17" fill="none" stroke="var(--primary)" stroke-width="3.5"/>
    <line x1="98" y1="78" x2="118" y2="98" stroke="var(--primary)" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="112" y="92" width="11" height="9" rx="2.5" fill="var(--primary)"/>
    <text x="86" y="122" text-anchor="middle" font-size="10.5" fill="var(--muted)" direction="ltr">${getLang() === "fa" ? "aZ9#k۲q" : "aZ9#k2q"}</text>
    <rect x="200" y="32" width="90" height="90" rx="10" fill="var(--surface-2)" stroke="var(--line)"/>
    ${qr}
    <g stroke="var(--muted)" stroke-width="3" stroke-linecap="round">
      <line x1="42" y1="144" x2="118" y2="144"/><line x1="42" y1="153" x2="94" y2="153"/>
    </g>
    <text x="134" y="153" font-size="10" fill="var(--muted)">${getLang() === "fa" ? "۲۴۸ کلمه" : "248 words"}</text>
  </svg>`;
}

function svgSettings() {
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <g transform="translate(38 30) scale(3.6)">
      <circle cx="12" cy="12" r="3" fill="var(--primary)"/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h.08a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51h.08a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82v.08a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" fill="none" stroke="var(--accent)" stroke-width="1.6"/>
    </g>
    <circle cx="196" cy="60" r="9" fill="var(--primary)"/>
    <circle cx="220" cy="60" r="9" fill="var(--accent)"/>
    <circle cx="244" cy="60" r="9" fill="var(--friday)"/>
    <circle cx="268" cy="60" r="9" fill="var(--holiday)"/>
    <path d="M196 104 v26 m-9 -9 l9 9 l9 -9" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M244 130 v-26 m-9 9 l9 -9 l9 9" stroke="var(--accent)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="196" y="146" text-anchor="middle" font-size="9" fill="var(--muted)">${getLang() === "fa" ? "خروجیِ پشتیبان" : "export"}</text>
    <text x="244" y="146" text-anchor="middle" font-size="9" fill="var(--muted)">${getLang() === "fa" ? "بازیابی" : "restore"}</text>
  </svg>`;
}

function svgAndroid() {
  return `<svg viewBox="0 0 320 168" class="feat-svg" direction="ltr" aria-hidden="true">
    <rect x="96" y="12" width="112" height="146" rx="20" fill="var(--surface-2)" stroke="var(--line)" stroke-width="2"/>
    <rect x="103" y="26" width="98" height="118" rx="13" fill="var(--surface)" stroke="var(--line)"/>
    <rect x="111" y="33" width="82" height="48" rx="9" fill="var(--surface-2)" stroke="var(--accent)"/>
    <text x="152" y="54" text-anchor="middle" font-size="13" font-weight="bold" fill="var(--accent)">دی ۱۰</text>
    <text x="152" y="70" text-anchor="middle" font-size="8.5" fill="var(--muted)">۱۴۰۵ · چهارشنبه</text>
    <rect x="111" y="88" width="82" height="19" rx="6" fill="var(--surface-2)" stroke="var(--line)"/>
    <circle cx="121" cy="97.5" r="4" fill="var(--primary)"/>
    <text x="129" y="101" font-size="8" fill="var(--text)">صبح ۰۵:۴۱</text>
    <rect x="111" y="113" width="82" height="19" rx="6" fill="var(--surface-2)" stroke="var(--line)"/>
    <circle cx="121" cy="122.5" r="4" fill="var(--accent)"/>
    <text x="129" y="126" font-size="8" fill="var(--text)">غروب ۱۷:۱۸</text>
    <path d="M252 46 v34 m-11 -11 l11 11 l11 -11" stroke="var(--accent)" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M236 38 h32" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round"/>
    <text x="252" y="104" text-anchor="middle" font-size="10" fill="var(--muted)">APK · PWA</text>
    <text x="252" y="122" text-anchor="middle" font-size="9" fill="var(--muted)">ویجتِ تقویم</text>
  </svg>`;
}

/* ═══════════ دادهٔ کارت‌ها ═══════════ */

const FEATURES = [
  {
    id: "calendar", svg: svgCalendar, tab: "calendar",
    fa: { t: "📅 تقویمِ سه‌گانه", d: "هجریِ شمسی، میلادی و قمری در یک نما؛ هر روز سه تاریخ را هم‌زمان ببینید، مناسبت‌ها و تعطیلاتِ رسمی را دنبال کنید، روزی را انتخاب و کارتِ تصویریِ تاریخ را بسازید و با یک کلیک اشتراک بگذارید." },
    en: { t: "📅 Triple Calendar", d: "Solar Hijri, Gregorian and Lunar calendars side by side; follow official holidays and occasions, pick any day and share it as a beautiful image card." },
    chips: { fa: ["مناسبت‌ها", "کارتِ تصویری", "جستجوی مناسبت", "نکتهٔ روز"], en: ["Occasions", "Share card", "Search", "Tip of the day"] },
  },
  {
    id: "convert", svg: svgConvert, tab: "convert",
    fa: { t: "🔄 تبدیل‌ها — شش ابزار زیرِ یک سقف", d: "تبدیلِ تاریخ میانِ سه تقویم، فاصلهٔ دو تاریخ، محاسبهٔ دقیقِ سن با انتخابِ تاریخِ تولد از رویِ تقویم، تبدیلِ ساعت میانِ منطقه‌های زمانیِ دنیا با ساعتِ تابستانی، تبدیلِ واحد از متر تا گیگابایت و تبدیلِ ارقامِ فارسی⇄انگلیسی." },
    en: { t: "🔄 Converters — six tools", d: "Date conversion across three calendars, date distance, exact age (pick your birth date on the calendar), world clock with DST, unit conversion from meters to gigabytes, and Persian⇄English digit conversion." },
    chips: { fa: ["تبدیل تاریخ", "فاصلهٔ دو تاریخ", "محاسبهٔ سن", "تبدیل ساعت", "تبدیل واحد", "تبدیل اعداد"], en: ["Date", "Distance", "Age", "Time zones", "Units", "Digits"] },
    chipSubs: ["convert", "convert", "age", "timezone", "unit", "digits"],
  },
  {
    id: "calc", svg: svgCalc, tab: "calc",
    fa: { t: "🧮 ماشین‌حسابِ مهندسی", d: "ماشین‌حسابِ کامل با توابعِ علمی، توان و ریشه، لگاریتم، مثلثات، درصد و حافظه — همه با ارقامِ فارسی و کاملاً آفلاین." },
    en: { t: "🧮 Scientific Calculator", d: "A full scientific calculator with powers, roots, logarithms, trigonometry, percent and memory — Persian digits, fully offline." },
    chips: { fa: ["توابعِ علمی", "حافظه", "ارقامِ فارسی"], en: ["Scientific", "Memory", "Persian digits"] },
  },
  {
    id: "fee", svg: svgFinance, tab: "fee",
    fa: { t: "💰 مالی — کارمزد تا فیشِ حقوق", d: "کارمزدِ کارت‌به‌کارتِ بانک‌ها، محاسبهٔ وام با قسطِ مساوی یا اصلِ مساوی و جدولِ ماه‌به‌ماه، و لیستِ حقوق و دستمزدِ ۱۴۰۵ با بیمه و مالیاتِ پلکانی." },
    en: { t: "💰 Finance — fees to payroll", d: "Bank card-to-card fees, loan calculator with equal installment or equal principal plus a monthly table, and the 1405 (2026/27) payroll with insurance and progressive tax." },
    chips: { fa: ["کارت به کارت", "وام و اقساط", "حقوق و دستمزد"], en: ["Card fees", "Loan", "Payroll"] },
    chipSubs: ["fee", "loan", "salary"],
  },
  {
    id: "prayer", svg: svgPrayer, tab: "prayer",
    fa: { t: "🕌 اوقات شرعی و قبله‌نما", d: "اوقاتِ پنج‌گانه بر پایهٔ مختصاتِ شهرتان با شش قراردادِ محاسبه، به‌همراه قبله‌نمایی که با قطب‌نمای گوشی می‌چرخد و جهتِ دقیق را نشان می‌دهد." },
    en: { t: "🕌 Prayer Times & Qibla", d: "The five daily times based on your city with six calculation conventions, plus a live Qibla compass that rotates with your phone's sensor." },
    chips: { fa: ["اوقات شرعی", "قبله‌نما", "شش قرارداد", "GPS"], en: ["Prayer times", "Qibla", "6 conventions", "GPS"] },
    chipSubs: ["prayer", "qibla"],
  },
  {
    id: "lit", svg: svgLit, tab: "lit",
    fa: { t: "📚 ادبیاتِ بزرگانِ شعر", d: "متنِ کاملِ اشعارِ ۱۱ یادگارِ شعرِ فارسی — از فردوسی و حافظ تا صائب و اوحدی — با تفسیر، فهرستِ غزل‌ها و داستان‌ها و چرخشِ «نمونهٔ دیگر»." },
    en: { t: "📚 Persian Poetry", d: "Complete poems of 11 masters of Persian poetry — from Ferdowsi and Hafez to Saib and Ouhadi — with commentary, index of ghazals and stories." },
    chips: { fa: ["۱۱ شاعر", "متنِ کامل", "تفسیر", "فهرست"], en: ["11 poets", "Full text", "Commentary", "Index"] },
  },
  {
    id: "games", svg: svgGames, tab: "games",
    fa: { t: "🎮 شش بازیِ کامل", d: "شطرنج، تخته‌نرد، حکم، دوز، منچِ چهارنفره و مار‌و‌پله — همه آفلاین، با کامپیوتر یا دوستان؛ وقت‌کشیِ خوش بدونِ اینترنت." },
    en: { t: "🎮 Six board games", d: "Chess, backgammon, Hokm, tic-tac-toe, four-player Ludo and Snakes & Ladders — all offline against the computer or friends." },
    chips: { fa: ["شطرنج", "نرد", "حکم", "دوز", "منچ", "مار و پله"], en: ["Chess", "Backgammon", "Hokm", "TTT", "Ludo", "S&L"] },
  },
  {
    id: "weather", svg: svgWeather, tab: "weather",
    fa: { t: "🌤 آب‌وهوای زندهٔ ایران", d: "وضعیتِ هوایِ لحظه‌ایِ شهرهای ایران و جهان با پیش‌بینیِ ساعتی و هفت‌روزه؛ داده‌ها از Open-Meteo و بازبینیِ خودکار هر ۱۰ دقیقه." },
    en: { t: "🌤 Live weather", d: "Current conditions for Iranian and world cities with hourly and 7-day forecasts; data by Open-Meteo, auto-refreshed every 10 minutes." },
    chips: { fa: ["شهرهای ایران", "ساعتی", "هفت‌روزه", "موقعیتِ من"], en: ["Iran cities", "Hourly", "7-day", "My location"] },
  },
  {
    id: "notes", svg: svgNotes, tab: "notes",
    fa: { t: "📝 یادداشت‌های رنگی", d: "یادداشت‌برداری با رنگ، برچسب، سنجاق به بالا، جست‌وجو و اتصال به تاریخِ شمسی — یادداشتِ هر روز رویِ خودِ تقویم نقطه می‌زند." },
    en: { t: "📝 Colorful notes", d: "Notes with colors, tags, pinning, search and a linked Solar date — days with notes are dotted right on the calendar." },
    chips: { fa: ["رنگ و برچسب", "جست‌وجو", "اتصال به تقویم"], en: ["Colors & tags", "Search", "Calendar link"] },
  },
  {
    id: "tools", svg: svgTools, tab: "tools",
    fa: { t: "🧰 ابزارهای روزمره", d: "تولیدِ رمزِ عبورِ امن با سنجشِ قدرت، سازندهٔ کدِ QR با دانلودِ PNG و شمارشگرِ متن (کلمه، جمله، زمانِ مطالعه) — همه کاملاً آفلاین رویِ دستگاهِ خودتان." },
    en: { t: "🧰 Everyday tools", d: "Secure password generator with strength meter, QR code maker with PNG download, and a text counter (words, sentences, reading time) — all offline on your device." },
    chips: { fa: ["رمزِ عبور", "کد QR", "شمارشگر متن"], en: ["Password", "QR code", "Text counter"] },
    chipSubs: ["password", "qr", "textcount"],
  },
  {
    id: "settings", svg: svgSettings, action: "settings",
    fa: { t: "⚙️ شخصی‌سازی و پشتیبان", d: "تمِ تیره/روشن، فونت، گردیِ گوشه‌ها، رنگِ تاکیدی، ارقامِ فارسی/لاتین و شهرِ پیش‌فرض؛ تنظیمات، یادداشت‌ها و شخصی‌سازی همه در یک فایلِ JSON پشتیبان و بازیابی می‌شوند." },
    en: { t: "⚙️ Personalize & backup", d: "Dark/light theme, fonts, corner radius, accent color, Persian/Latin digits and default city; settings, notes and personalization are exported and restored as one JSON file." },
    chips: { fa: ["تم و رنگ", "فونت", "پشتیبانِ JSON"], en: ["Theme & color", "Font", "JSON backup"] },
  },
  {
    id: "android", svg: svgAndroid, href: "https://github.com/AnyToolir/anytoolir.github.io/releases",
    fa: { t: "🤖 اندروید و نصبِ آفلاین", d: "AnyTool یک PWA است: از مرورگر روی گوشی نصب می‌شود و بدونِ اینترنت کار می‌کند. نسخهٔ اندروید با ویجتِ تقویم و اوقات شرعی از صفحهٔ انتشارهای گیت‌هاب قابلِ دریافت است." },
    en: { t: "🤖 Android & offline install", d: "AnyTool is a PWA: install it from your phone's browser and it works offline. The Android app with a calendar and prayer-times widget is available on GitHub Releases." },
    chips: { fa: ["PWA", "APK", "ویجتِ اندروید"], en: ["PWA", "APK", "Android widget"] },
  },
];

/* ═══════════ رندر ═══════════ */

let goFn = null;

function renderFeatures() {
  const fa = getLang() === "fa";
  const loc = (f) => (fa ? f.fa : f.en);

  $("featHeroTitle").textContent = L("featHeroTitle");
  $("featHeroSub").textContent = L("featHeroSub");
  $("featHeroMeta").innerHTML = [
    L("featMeta1"), L("featMeta2"), L("featMeta3"), L("featMeta4"),
  ].map((x) => `<span class="feat-meta-chip">${x}</span>`).join("");

  $("featGrid").innerHTML = FEATURES.map((f) => {
    const c = loc(f);
    const chips = (f.chips?.[fa ? "fa" : "en"]) || [];
    const subs = f.chipSubs || [];
    const chipHtml = chips
      .map((label, i) =>
        f.chipSubs
          ? `<button type="button" class="feat-chip" data-go="${f.tab}" data-sub="${subs[i] || ""}">${label} ↗</button>`
          : `<span class="feat-chip static">${label}</span>`
      )
      .join("");
    const cta = f.href
      ? `<a class="feat-cta primary-btn" href="${f.href}" target="_blank" rel="noopener">${L("featGoAndroid")} ↗</a>`
      : `<button type="button" class="feat-cta primary-btn" data-go="${f.action === "settings" ? "settings" : f.tab}">${f.action === "settings" ? L("featGoSettings") : L("featGo")}</button>`;
    return `<article class="feat-card" id="feat-${f.id}">
      <div class="feat-preview">${f.svg()}</div>
      <div class="feat-body">
        <h3>${c.t}</h3>
        <p>${c.d}</p>
        <div class="feat-chips">${chipHtml}</div>
        ${cta}
      </div>
    </article>`;
  }).join("");
}

export function initFeatures(ctx) {
  goFn = ctx.go || (() => {});
  renderFeatures();
  document.addEventListener("anytool:lang", renderFeatures);
  $("featGrid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (!b) return;
    goFn(b.dataset.go, b.dataset.sub || null);
  });
}
