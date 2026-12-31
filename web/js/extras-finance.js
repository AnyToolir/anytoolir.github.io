// ═══ AnyTool v1.1 — زیرگروه‌های «مالی»: وام و اقساط + حقوق و دستمزد ═══
// محاسبات کاملاً محلی؛ ارقام و برچسب‌ها دو زبانه با L()/D()/N().

import { L, D, N, enDigits } from "./i18n.js";

const $ = (id) => document.getElementById(id);

/** ورودی عددیِ آزاد (با ارقام فارسی/لاتین و جداکننده) → عدد */
function parseNum(el) {
  const raw = enDigits(el.value).replace(/[^\d.]/g, "");
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : NaN;
}

/* ═══════════ وام و اقساط ═══════════ */

function loanSchedule(P, annualRate, months, type) {
  const r = annualRate / 100 / 12;
  const rows = [];
  if (type === "annuity") {
    const pay = r === 0 ? P / months : (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    let remain = P;
    for (let i = 1; i <= months; i++) {
      const interest = remain * r;
      const principal = pay - interest;
      remain = Math.max(0, remain - principal);
      rows.push({ i, principal, interest, pay, remain });
    }
  } else {
    const base = P / months;
    let remain = P;
    for (let i = 1; i <= months; i++) {
      const interest = remain * r;
      remain = Math.max(0, remain - base);
      rows.push({ i, principal: base, interest, pay: base + interest, remain });
    }
  }
  return rows;
}

export function initLoan() {
  let showAll = false;

  const run = () => {
    const P = parseNum($("loanAmount"));
    const rate = parseNum($("loanRate"));
    const years = parseNum($("loanYears"));
    const out = $("loanResult");
    const tbl = $("loanTable");
    if (!(P > 0) || !(years > 0) || !(rate >= 0) || Number.isNaN(P) || Number.isNaN(rate) || Number.isNaN(years)) {
      out.innerHTML = `<div class="empty-note">${L("loanErr")}</div>`;
      tbl.innerHTML = "";
      return;
    }
    const months = Math.round(years * 12);
    if (months < 1 || months > 1200) {
      out.innerHTML = `<div class="empty-note">${L("loanErr")}</div>`;
      tbl.innerHTML = "";
      return;
    }
    const type = $("loanType").value;
    const rows = loanSchedule(P, rate, months, type);
    const totalPay = rows.reduce((s, r) => s + r.pay, 0);
    const totalInterest = totalPay - P;
    const annuity = type === "annuity";

    const stat = (k, v, cls = "") =>
      `<div class="loan-stat${cls ? " " + cls : ""}"><span class="ls-lbl">${L(k)}</span><span class="ls-val">${v}</span></div>`;

    out.innerHTML = `
      <div class="loan-stats">
        ${annuity
          ? stat("loanMonthly", `<b>${D(N(rows[0].pay))}</b> <small>${L("unitToman")}</small>`)
          : stat("loanMonthlyFirst", `<b>${D(N(rows[0].pay))}</b> <small>${L("unitToman")}</small>`) + stat("loanMonthlyLast", `<b>${D(N(rows[months - 1].pay))}</b> <small>${L("unitToman")}</small>`)}
        ${stat("loanTotal", D(N(totalPay)))}
        ${stat("loanInterest", D(N(totalInterest)), "neg")}
        ${stat("loanPrincipal", D(N(P)))}
      </div>
      <div class="loan-bar" title="${L("loanPrincipal")} / ${L("loanInterest")}">
        <div class="loan-bar-p" style="width:${((P / totalPay) * 100).toFixed(1)}%"></div>
        <div class="loan-bar-i"></div>
      </div>
      <div class="loan-bar-legend">
        <span><i class="dot dot-p"></i> ${L("loanPrincipal")} ${D(((P / totalPay) * 100).toFixed(0))}٪</span>
        <span><i class="dot dot-i"></i> ${L("loanInterest")} ${D(((totalInterest / totalPay) * 100).toFixed(0))}٪</span>
      </div>`;

    const head = `<tr><th>${L("loanColNo")}</th><th>${L("loanColPrincipal")}</th><th>${L("loanColInterest")}</th><th>${L("loanColPayment")}</th><th>${L("loanColRemain")}</th></tr>`;
    const shown = showAll ? rows : rows.slice(0, 12);
    const body = shown
      .map(
        (r) =>
          `<tr><td>${D(r.i)}</td><td>${D(N(r.principal))}</td><td>${D(N(r.interest))}</td><td class="td-b">${D(N(r.pay))}</td><td>${D(N(r.remain))}</td></tr>`
      )
      .join("");
    tbl.innerHTML = `
      <div class="fee-sec">
        <h3>${L("loanSchedule")}</h3>
        <div class="fee-svc-wrap loan-tbl-wrap">
          <table class="fee-svc loan-tbl"><thead>${head}</thead><tbody>${body}</tbody></table>
        </div>
        ${months > 12 ? `<button id="loanToggle" class="ghost-btn loan-toggle">${showAll ? L("loanShowLess") : L("loanShowAll")}</button>` : ""}
      </div>`;
    const tgl = $("loanToggle");
    if (tgl) tgl.addEventListener("click", () => { showAll = !showAll; run(); });
  };

  $("btnLoan").addEventListener("click", run);
  ["loanAmount", "loanRate", "loanYears"].forEach((id) => $(id).addEventListener("keydown", (e) => e.key === "Enter" && run()));
  $("loanType").addEventListener("change", run);
}

/* ═══════════ حقوق و دستمزد ۱۴۰۵ ═══════════ */

// قانونِ بودجهٔ ۱۴۰۵ (بر پایهٔ گزارش‌های حسابداری، دی ۱۴۰۵)
const SALARY_1405 = {
  exempt: 40_000_000, // معافیتِ ماهانه
  // پله‌ها روی «مازادِ پس از معافیت و کسورات» اعمال می‌شوند؛
  // پهناها از پله‌های مطلقِ درآمد می‌آیند: ۴۰–۸۰م (۱۰٪) · ۸۰–۱۰۰م (۱۵٪) · ۱۰۰–۱۲۰م (۲۰٪) · ۱۲۰–۱۴۰م (۲۵٪) · +۱۴۰م (۳۰٪)
  brackets: [
    { width: 40_000_000, rate: 0.10, from: 40_000_000, to: 80_000_000 },
    { width: 20_000_000, rate: 0.15, from: 80_000_000, to: 100_000_000 },
    { width: 20_000_000, rate: 0.20, from: 100_000_000, to: 120_000_000 },
    { width: 20_000_000, rate: 0.25, from: 120_000_000, to: 140_000_000 },
    { width: Infinity, rate: 0.30, from: 140_000_000, to: Infinity },
  ],
  insRate: 0.07, // سهمِ کارمند
  insCap: 116_378_500, // سقفِ بیمه (۷ × حداقل‌دستمزدِ روزانه، ماهِ ۳۰ روزه)
};

/** مالیاتِ پلکانی — excess = مازادِ پس از معافیت و دو-هفتمِ بیمه */
function salaryTax(excess) {
  const rows = [];
  let tax = 0;
  let pos = 0;
  for (const b of SALARY_1405.brackets) {
    if (excess <= pos) break;
    const part = Math.min(excess - pos, b.width);
    const amount = part * b.rate;
    tax += amount;
    rows.push({ ...b, part, amount });
    pos += b.width;
  }
  return { tax, rows };
}

export function initSalary() {
  const run = () => {
    const gross = parseNum($("salaryAmount"));
    const out = $("salaryResult");
    const tbl = $("salaryTable");
    if (!(gross > 0) || Number.isNaN(gross)) {
      out.innerHTML = `<div class="empty-note">${L("salaryErr")}</div>`;
      tbl.innerHTML = "";
      return;
    }
    const insured = $("salaryInsured").checked;
    const insBase = Math.min(gross, SALARY_1405.insCap);
    const insurance = insured ? insBase * SALARY_1405.insRate : 0;
    // دو-هفتمِ بیمهٔ سهمِ کارمند از مبنای مالیات کسر می‌شود (مادهٔ ۹۱)
    const taxableBase = Math.max(0, gross - SALARY_1405.exempt - (insured ? (2 / 7) * insurance : 0));
    const { tax, rows } = salaryTax(taxableBase);
    const net = gross - insurance - tax;
    const eff = gross > 0 ? (tax / gross) * 100 : 0;

    const stat = (k, v, cls = "") =>
      `<div class="loan-stat${cls ? " " + cls : ""}"><span class="ls-lbl">${L(k)}</span><span class="ls-val">${v}</span></div>`;

    out.innerHTML = `
      <div class="loan-stats">
        ${stat("salaryGross", D(N(gross)))}
        ${insured ? stat("salaryInsurance", D(N(insurance)), "neg") : ""}
        ${stat("salaryTaxable", D(N(taxableBase)))}
        ${stat("salaryTax", D(N(tax)), "neg")}
        ${stat("salaryNet", `<b>${D(N(net))}</b>`)}
        ${stat("salaryEffective", `${D(eff.toFixed(1))}٪`)}
      </div>`;

    const head = `<tr><th>${L("salaryBracketCol")}</th><th>${L("salaryRateCol")}</th><th>${L("salaryAmountCol")}</th></tr>`;
    const fmtM = (n) => D(N(n));
    let body = `<tr><td>${L("salaryExemptRow")}</td><td>${D(0)}٪</td><td>${D(0)}</td></tr>`;
    body += rows
      .map((r) => `<tr><td>${fmtM(r.from)} – ${r.to === Infinity ? "∞" : fmtM(r.to)}</td><td>${D((r.rate * 100).toFixed(0))}٪</td><td>${D(N(r.amount))}</td></tr>`)
      .join("");
    tbl.innerHTML = `
      <div class="fee-sec">
        <h3>${L("salaryBrackets")}</h3>
        <div class="fee-svc-wrap loan-tbl-wrap">
          <table class="fee-svc loan-tbl"><thead>${head}</thead><tbody>${body}</tbody></table>
        </div>
      </div>`;
  };

  $("btnSalary").addEventListener("click", run);
  $("salaryAmount").addEventListener("keydown", (e) => e.key === "Enter" && run());
  $("salaryInsured").addEventListener("change", run);
}

/** به‌روزرسانی متن‌های ثابت با زبانِ جاری */
export function updateFinanceLang() {
  $("loanTitle").textContent = L("loanTitle");
  $("loanSub").textContent = L("loanSub");
  $("loanAmountLbl").textContent = L("loanAmountLbl");
  $("loanRateLbl").textContent = L("loanRateLbl");
  $("loanYearsLbl").textContent = L("loanYearsLbl");
  $("loanTypeLbl").textContent = L("loanTypeLbl");
  $("loanType").options[0].textContent = L("loanAnnuity");
  $("loanType").options[1].textContent = L("loanStraight");
  $("btnLoan").textContent = L("loanCalcBtn");
  $("salaryTitle").textContent = L("salaryTitle");
  $("salarySub").textContent = L("salarySub");
  $("salaryAmountLbl").textContent = L("salaryAmountLbl");
  $("salaryInsuredLbl").textContent = L("salaryInsuredLbl");
  $("btnSalary").textContent = L("salaryCalcBtn");
  $("salarySrcTitle").textContent = L("salarySrcTitle");
  $("salarySrcP1").textContent = L("salarySrcP1");
  $("salarySrcP2").textContent = L("salarySrcP2");
}
