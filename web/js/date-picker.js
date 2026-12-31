// ═══ AnyTool v1.2 — انتخابگر تاریخِ شمسی (دیالوگِ تقویم) ═══
// تقویمِ ماهانهٔ کوچک که کاربر تاریخ را از روی آن انتخاب می‌کند:
// محاسبات با هستهٔ Rust (WASM)، رابط دو زبانه، مناسبت‌ها و امروزِ هایلایت‌شده.
// قابل استفاده از هر ماژول: openDatePicker({ value, title, onPick })

import { L, D, getLang } from "./i18n.js";

const $ = (id) => document.getElementById(id);

const WD_FA = ["ش", "ی", "د", "س", "چ", "پ", "ج"];
const WD_EN = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];
const JM_FA = ["فروردین","اردیبهشت","خرداد","تیر","مرداد","شهریور","مهر","آبان","آذر","دی","بهمن","اسفند"];
const JM_EN = ["Farvardin","Ordibehesht","Khordad","Tir","Mordad","Shahrivar","Mehr","Aban","Azar","Dey","Bahman","Esfand"];

/* سال‌های قابل انتخاب (شمسی): ۱۲۸۰ تا ۱۴۷۰ — از تولدِ صدساله‌ها تا آیندهٔ نزدیک */
const YEAR_MIN = 1280;
const YEAR_MAX = 1470;

let api = null;
let hijriOffsetFn = () => 0;
let todayJdnFn = () => null;

let dpY = 1405;          // سالِ شمسیِ نمایش‌داده‌شده
let dpM = 1;             // ماهِ شمسی
let selected = null;     // {y, m, d} شمسیِ هایلایت‌شده (مقدار فعلی ورودی)
let onPickCb = null;     // callback(cell) — cell از هستهٔ WASM: jalali/greg/hijri/weekday/jdn

function monthData(y, m) {
  return api({ t: "month", cal: "jalali", y, m, hijri_offset: hijriOffsetFn(), today_jdn: todayJdnFn() });
}

/** {y,m,d} شمسیِ یک jdn */
function cellOfJdn(jdn) {
  return api({ t: "day", jdn, hijri_offset: hijriOffsetFn(), today_jdn: todayJdnFn() });
}

function todayJalali() {
  return cellOfJdn(todayJdnFn()).jalali;
}

/* ─── رندر ─── */

function fillSelects() {
  const fa = getLang() === "fa";
  $("dpMonth").innerHTML = (fa ? JM_FA : JM_EN).map((n, i) => `<option value="${i + 1}">${n}</option>`).join("");
  const ys = [];
  for (let y = YEAR_MIN; y <= YEAR_MAX; y++) ys.push(y);
  $("dpYear").innerHTML = ys.map((y) => `<option value="${y}">${fa ? D(y) : y}</option>`).join("");
  $("dpMonth").value = String(dpM);
  $("dpYear").value = String(dpY);
}

function renderGrid() {
  const fa = getLang() === "fa";
  const grid = $("dpGrid");
  const data = monthData(dpY, dpM);
  if (data.error) { grid.innerHTML = `<div class="dp-empty">${L("dpEmpty")}</div>`; return; }

  let html = `<div class="dp-weekdays">${(fa ? WD_FA : WD_EN).map((w, i) => `<span class="dp-wd${i === 6 ? " fri" : ""}">${w}</span>`).join("")}</div>`;
  for (const week of data.weeks) {
    html += `<div class="dp-week">`;
    for (const cell of week) {
      const isSel = selected && cell.jalali.y === selected.y && cell.jalali.m === selected.m && cell.jalali.d === selected.d;
      const cls = [
        "dp-day",
        cell.other ? "other" : "",
        cell.friday ? "fri" : "",
        cell.holiday ? "holiday" : "",
        cell.today ? "today" : "",
        isSel ? "sel" : "",
      ].filter(Boolean).join(" ");
      const occ = cell.occ && cell.occ.length && !cell.other ? ` title="${cell.occ.map((o) => (fa ? o.fa : o.en)).join("، ")}"` : "";
      html += `<button type="button" class="${cls}" data-jdn="${cell.jdn}"${cell.other ? " disabled" : ""}${occ}>
        <span class="dp-main">${D(cell.jalali.d)}</span><span class="dp-sub">${D(cell.greg.d)}</span>
      </button>`;
    }
    html += `</div>`;
  }
  grid.innerHTML = html;
}

function rerender() {
  fillSelects();
  renderGrid();
}

function shift(delta) {
  let m = dpM + delta;
  let y = dpY;
  if (m < 1) { m = 12; y -= 1; }
  if (m > 12) { m = 1; y += 1; }
  if (y < YEAR_MIN || y > YEAR_MAX) return;
  dpM = m; dpY = y;
  fillSelects();
  renderGrid();
}

/* ─── رابط عمومی ─── */

/**
 * بازکردنِ انتخابگرِ تاریخ
 * @param {Object} opts
 *   value:  {y, m, d} شمسیِ اولیه (یا null = امروز)
 *   title:  عنوانِ بالای تقویم (مثلاً برچسبِ ورودی)
 *   onPick: callback(cell) پس از انتخاب — cell.jalali / cell.greg / cell.hijri / weekday / jdn
 */
export function openDatePicker(opts = {}) {
  if (!api) return;
  selected = null;
  if (opts.value && Number.isFinite(opts.value.y) && Number.isFinite(opts.value.m) && Number.isFinite(opts.value.d)) {
    const r = monthData(opts.value.y, opts.value.m);
    if (!r.error) {
      selected = { y: opts.value.y, m: opts.value.m, d: opts.value.d };
      dpY = opts.value.y;
      dpM = opts.value.m;
    }
  } else {
    const t = todayJalali();
    dpY = t.y;
    dpM = t.m;
  }
  onPickCb = opts.onPick || null;
  $("dpTitle").textContent = opts.title || L("dpDefaultTitle");
  rerender();
  $("datePickerDlg").showModal();
}

/** راه‌اندازی — یک‌بار از app.js با دسترسیِ هسته فراخوانی می‌شود */
export function initDatePicker(ctx) {
  api = ctx.api;
  hijriOffsetFn = ctx.hijriOffset || (() => 0);
  todayJdnFn = ctx.todayJdn || (() => null);

  $("dpPrev").addEventListener("click", () => shift(-1));
  $("dpNext").addEventListener("click", () => shift(1));
  $("dpMonth").addEventListener("change", (e) => { dpM = parseInt(e.target.value, 10); renderGrid(); });
  $("dpYear").addEventListener("change", (e) => { dpY = parseInt(e.target.value, 10); renderGrid(); });
  $("dpToday").addEventListener("click", () => {
    const t = todayJalali();
    dpY = t.y; dpM = t.m;
    fillSelects();
    renderGrid();
  });
  $("dpClose").addEventListener("click", () => $("datePickerDlg").close());

  $("dpGrid").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-jdn]");
    if (!b || b.classList.contains("other")) return;
    const cell = cellOfJdn(parseInt(b.dataset.jdn, 10));
    $("datePickerDlg").close();
    if (onPickCb) onPickCb(cell);
  });

  // تغییر زبان هنگامِ باز بودن → بازنویسی با زبانِ تازه
  document.addEventListener("anytool:lang", () => {
    if ($("datePickerDlg").open) rerender();
    else { try { fillSelects(); } catch {} }
  });
}
