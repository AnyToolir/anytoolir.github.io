// ═══ AnyTool v1.1 — زیرگروه‌های «تبدیل‌ها»: محاسبهٔ سن + تبدیل اعداد ═══
// همهٔ محاسباتِ تاریخ با هستهٔ Rust (WASM)؛ رابط دو زبانه با L()/D()/N().

import { L, D, N, enDigits } from "./i18n.js";

const $ = (id) => document.getElementById(id);

/* ═══════════ محاسبهٔ سن ═══════════ */

const WD_FA = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const WD_EN = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const JM_FA = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const JM_EN = ["Farvardin","Ordibehesht","Khordad","Tir","Mordad","Shahrivar","Mehr","Aban","Azar","Dey","Bahman","Esfand"];

/** تحلیل ۱۳۷۰/6/15 → {y, m, d} با ارقامِ فارسی/لاتین */
function parseJalali(str) {
  const p = enDigits(String(str)).trim().split(/[\/\-.]/).map((x) => parseInt(x, 10));
  if (p.length !== 3 || p.some((x) => !Number.isFinite(x))) return null;
  const [y, m, d] = p;
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1 || y > 1600) return null;
  return { y, m, d };
}

function cellOf(api, jdn, hijriOffset, todayJdn) {
  return api({ t: "day", jdn, hijri_offset: hijriOffset, today_jdn: todayJdn });
}

export function initAge(ctx) {
  const { api, toast, lang, todayJdn, hijriOffset } = ctx;

  const run = () => {
    const out = $("ageResult");
    const birth = parseJalali($("ageBirth").value);
    if (!birth) {
      out.innerHTML = `<div class="empty-note">${L("ageErr")}</div>`;
      return;
    }
    let toCell = null;
    const toStr = $("ageTo").value.trim();
    if (toStr) {
      const to = parseJalali(toStr);
      if (!to) {
        out.innerHTML = `<div class="empty-note">${L("ageErr")}</div>`;
        return;
      }
      const res = api({ t: "convert", cal: "jalali", y: to.y, m: to.m, d: to.d, hijri_offset: hijriOffset() });
      if (res.error) {
        out.innerHTML = `<div class="empty-note">${L("ageErr")}</div>`;
        return;
      }
      toCell = res;
    } else {
      toCell = cellOf(api, todayJdn(), hijriOffset(), todayJdn());
    }

    const bRes = api({ t: "convert", cal: "jalali", y: birth.y, m: birth.m, d: birth.d, hijri_offset: hijriOffset() });
    if (bRes.error) {
      out.innerHTML = `<div class="empty-note">${L("ageErr")}</div>`;
      return;
    }
    if (bRes.jdn > toCell.jdn) {
      out.innerHTML = `<div class="empty-note">${L("ageFutureErr")}</div>`;
      return;
    }

    const fa = lang() === "fa";
    const wd = (w) => (fa ? WD_FA : WD_EN)[w];
    const jm = (m) => (fa ? JM_FA : JM_EN)[m - 1];

    // سن دقیق: شبیهِ تفریقِ ستونی روی تقویمِ شمسی
    let y = toCell.jalali.y - bRes.jalali.y;
    let m = toCell.jalali.m - bRes.jalali.m;
    let d = toCell.jalali.d - bRes.jalali.d;
    if (d < 0) {
      m -= 1;
      const pm = toCell.jalali.m - 1 < 1 ? 12 : toCell.jalali.m - 1;
      const py = toCell.jalali.m - 1 < 1 ? toCell.jalali.y - 1 : toCell.jalali.y;
      const dimRes = api({ t: "month", cal: "jalali", y: py, m, hijri_offset: hijriOffset() });
      const dim = dimRes.error ? 30 : dimRes.weeks.flat().filter((c) => !c.other).length;
      d += dim;
    }
    if (m < 0) {
      m += 12;
      y -= 1;
    }

    const totalDays = toCell.jdn - bRes.jdn;
    const totalMonths = y * 12 + m;

    // تولدِ بعدی (شمسی)
    let nbY = toCell.jalali.y;
    let nbRes = api({ t: "convert", cal: "jalali", y: nbY, m: birth.m, d: birth.d, hijri_offset: hijriOffset() });
    if (!nbRes.error && nbRes.jdn < toCell.jdn) {
      nbY += 1;
      nbRes = api({ t: "convert", cal: "jalali", y: nbY, m: birth.m, d: birth.d, hijri_offset: hijriOffset() });
    }
    const isToday = !nbRes.error && nbRes.jdn === toCell.jdn;
    const daysToNext = nbRes.error ? null : nbRes.jdn - toCell.jdn;

    const row = (k, v) => `<div class="age-row"><span class="dt-label">${L(k)}</span><span class="dt-val">${v}</span></div>`;
    const big = `<div class="age-big">
        <span class="age-num">${D(y)}</span><span class="age-unit">${L("ageYears")}</span>
        <span class="age-sep">،</span>
        <span class="age-num">${D(m)}</span><span class="age-unit">${L("ageMonths")}</span>
        <span class="age-sep">،</span>
        <span class="age-num">${D(d)}</span><span class="age-unit">${L("ageDays")}</span>
      </div>`;

    out.innerHTML = `
      ${big}
      ${isToday ? `<div class="occ-chip"><span>${L("ageTodayBd")}</span></div>` : ""}
      <div class="date-rows">
        ${row("ageBirthWd", wd(bRes.weekday))}
        ${row("ageTotalDays", D(N(totalDays)))}
        ${row("ageTotalWeeks", D(Math.floor(totalDays / 7)))}
        ${row("ageTotalMonths", D(N(totalMonths)))}
        ${daysToNext !== null ? row("ageNextBdIn", `${D(N(daysToNext))} ${L("ageDays")} — ${wd(nbRes.weekday)}`) : ""}
        ${daysToNext !== null ? row("ageNextBd", `${D(nbRes.jalali.d)} ${jm(nbRes.jalali.m)} ${D(nbRes.jalali.y)}`) : ""}
      </div>`;
  };

  $("btnAge").addEventListener("click", run);
  ["ageBirth", "ageTo"].forEach((id) => $(id).addEventListener("keydown", (e) => e.key === "Enter" && run()));
}

/* ═══════════ تبدیل اعداد فارسی ⇄ انگلیسی ═══════════ */

const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

function toFaDigits(s) {
  return String(s).replace(/[0-9]/g, (d) => FA[d]);
}
function toEnDigitsFull(s) {
  return String(s)
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));
}

export function initDigits(ctx) {
  const { toast } = ctx;

  const doConvert = (mode) => {
    const src = $("digitsInput").value;
    const out = mode === "fa" ? toFaDigits(src) : toEnDigitsFull(src);
    $("digitsOutput").value = out;
    const n = (out.match(/[0-9]/g) || []).length + (out.match(/[۰-۹]/g) || []).length;
    $("digitsStats").innerHTML = src
      ? `<span class="meta-chip">${D(src.length)} ${L("digitsChars")}</span><span class="meta-chip">${D(n)} ${L("digitsConverted")}</span>`
      : "";
  };

  $("digitsToFa").addEventListener("click", () => doConvert("fa"));
  $("digitsToEn").addEventListener("click", () => doConvert("en"));
  $("digitsSwap").addEventListener("click", () => {
    const t = $("digitsInput").value;
    $("digitsInput").value = $("digitsOutput").value;
    $("digitsOutput").value = t;
  });
  $("digitsCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("digitsOutput").value);
      toast(L("digitsCopied"));
    } catch {}
  });
  $("digitsClear").addEventListener("click", () => {
    $("digitsInput").value = "";
    $("digitsOutput").value = "";
    $("digitsStats").innerHTML = "";
  });
}

/** به‌روزرسانی متن‌های ثابت با زبانِ جاری */
export function updateConvertLang() {
  $("ageTitle").textContent = L("ageTitle");
  $("ageSub").textContent = L("ageSub");
  $("ageBirthLbl").textContent = L("ageBirthLbl");
  $("ageToLbl").textContent = L("ageToLbl");
  $("btnAge").textContent = L("ageCalcBtn");
  $("digitsTitle").textContent = L("digitsTitle");
  $("digitsSub").textContent = L("digitsSub");
  $("digitsInLbl").textContent = L("digitsInLbl");
  $("digitsOutLbl").textContent = L("digitsOutLbl");
  $("digitsToFa").textContent = L("digitsToFa");
  $("digitsToEn").textContent = L("digitsToEn");
  $("digitsCopy").textContent = L("digitsCopyBtn");
  $("digitsClear").textContent = L("digitsClearBtn");
}
