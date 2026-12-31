// ═══ AnyTool v1.1 — زیرگروه‌های «ابزارها»: رمز عبور، QR، شمارشگر متن + پشتیبان‌گیری ═══
// همه‌چیز محلی و آفلاین؛ کتابخانهٔ QR (MIT، Kazuhiko Arase) به‌صورت vendor ضمیمه شده است.

import { L, D, N } from "./i18n.js";

const $ = (id) => document.getElementById(id);

/* ═══════════ تولید رمز عبور امن ═══════════ */

const PW_SETS = {
  lower: "abcdefghijklmnopqrstuvwxyz",
  upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digit: "0123456789",
  symbol: "!@#$%^&*()-_=+[]{};:,.?/",
};
const AMBIG = /[0O1lI|`'"]/g;

/** عدد تصادفیِ امنِ در بازهٔ [0, max) */
function randInt(max) {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let v;
  do {
    crypto.getRandomValues(buf);
    v = buf[0];
  } while (v >= limit);
  return v % max;
}

export function initPassword(ctx) {
  const { toast } = ctx;

  const generate = () => {
    let pool = "";
    if ($("pwLower").checked) pool += PW_SETS.lower;
    if ($("pwUpper").checked) pool += PW_SETS.upper;
    if ($("pwDigit").checked) pool += PW_SETS.digit;
    if ($("pwSymbol").checked) pool += PW_SETS.symbol;
    if ($("pwNoAmbig").checked) pool = pool.replace(AMBIG, "");
    const len = parseInt($("pwLen").value, 10);
    $("pwLenLbl").textContent = `${L("pwLenLbl")}: ${D(len)}`;
    if (!pool) {
      $("pwOutput").textContent = "—";
      $("pwBar").style.width = "0%";
      $("pwStrength").textContent = L("pwEmptyErr");
      return;
    }
    let out = "";
    for (let i = 0; i < len; i++) out += pool[randInt(pool.length)];
    $("pwOutput").textContent = out;
    // آنتروپی: بیت به‌ازای هر کاراکتر × طول
    const bits = Math.round(len * Math.log2(pool.length));
    const pct = Math.min(100, (bits / 128) * 100);
    let label = L("pwWeak");
    let cls = "weak";
    if (bits >= 100) { label = L("pwVeryStrong"); cls = "vstrong"; }
    else if (bits >= 70) { label = L("pwStrong"); cls = "strong"; }
    else if (bits >= 45) { label = L("pwFair"); cls = "fair"; }
    $("pwBar").style.width = `${pct}%`;
    $("pwBar").className = `pw-bar-fill ${cls}`;
    $("pwStrength").innerHTML = `${label} · ${L("pwEntropy", { v: D(bits) })}`;
  };

  $("pwRefresh").addEventListener("click", generate);
  $("pwLen").addEventListener("input", generate);
  ["pwLower", "pwUpper", "pwDigit", "pwSymbol", "pwNoAmbig"].forEach((id) => $(id).addEventListener("change", generate));
  $("pwCopy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("pwOutput").textContent);
      toast(L("pwCopied"));
    } catch {}
  });
  generate();
}

/* ═══════════ سازندهٔ کد QR ═══════════ */

export function initQr(ctx) {
  const { toast } = ctx;

  const draw = () => {
    const text = $("qrInput").value.trim();
    if (!text) {
      toast(L("qrErr"));
      return;
    }
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    const canvas = $("qrCanvas");
    const size = canvas.width;
    const ctx2 = canvas.getContext("2d");
    const quiet = 2; // حاشیهٔ سکوت (ماژول)
    const cell = Math.floor(size / (n + quiet * 2));
    const offset = Math.floor((size - cell * n) / 2);
    ctx2.fillStyle = "#ffffff";
    ctx2.fillRect(0, 0, size, size);
    ctx2.fillStyle = "#0d1520";
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (qr.isDark(y, x)) ctx2.fillRect(offset + x * cell, offset + y * cell, cell, cell);
      }
    }
    $("qrWrap").hidden = false;
    $("qrDownload").hidden = false;
    toast(L("qrReady"));
  };

  $("btnQr").addEventListener("click", draw);
  $("qrInput").addEventListener("keydown", (e) => e.key === "Enter" && draw());
  $("qrDownload").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = $("qrCanvas").toDataURL("image/png");
    a.download = "anytool-qr.png";
    a.click();
  });
}

/* ═══════════ شمارشگر متن ═══════════ */

export function initTextCount() {
  const update = () => {
    const s = $("tcInput").value;
    const words = s.trim() ? s.trim().split(/\s+/).length : 0;
    const chars = s.length;
    const noSpace = s.replace(/\s/g, "").length;
    const lines = s ? s.split(/\n/).length : 0;
    const sentences = (s.match(/[.!?؟…؛]+/g) || []).length;
    const readMin = words / 200;
    const speakMin = words / 130;
    const fmtTime = (m) => (m < 1 ? `${D(Math.round(m * 60))} ${L("tcSec")}` : `${D(m.toFixed(1))} ${L("tcMinute")}`);
    const box = (v, k) => `<div class="tc-box"><span class="tc-num">${D(N(v))}</span><span class="tc-lbl">${L(k)}</span></div>`;
    $("tcStats").innerHTML = s
      ? `${box(words, "tcWords")}${box(chars, "tcChars")}${box(noSpace, "tcCharsNoSpace")}${box(lines, "tcLines")}${box(sentences, "tcSentences")}
         <div class="tc-box tc-time"><span class="tc-lbl">${L("tcReadTime")}</span><span class="tc-sub">${fmtTime(readMin)}</span></div>
         <div class="tc-box tc-time"><span class="tc-lbl">${L("tcSpeakTime")}</span><span class="tc-sub">${fmtTime(speakMin)}</span></div>`
      : "";
  };
  $("tcInput").addEventListener("input", update);
  $("tcClear").addEventListener("click", () => {
    $("tcInput").value = "";
    update();
  });
}

/* ═══════════ پشتیبان‌گیری و بازیابی ═══════════ */

export function initBackup(ctx) {
  const { toast } = ctx;

  $("btnBackupExport").addEventListener("click", () => {
    const data = { app: "AnyTool", version: 1, exportedAt: new Date().toISOString(), kv: {} };
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith("anytool.")) data.kv[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const d = new Date();
    a.download = `anytool-backup-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast(L("backupDone"));
  });

  $("btnBackupImport").addEventListener("click", () => $("backupFile").click());
  $("backupFile").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (data.app !== "AnyTool" || !data.kv || typeof data.kv !== "object") throw new Error("bad");
      if (!confirm(L("backupConfirm"))) return;
      for (const [k, v] of Object.entries(data.kv)) {
        if (k.startsWith("anytool.")) localStorage.setItem(k, v);
      }
      toast(L("backupImported"));
      setTimeout(() => location.reload(), 900);
    } catch {
      toast(L("backupErr"));
    }
  });
}

/* ═══════════ متن‌های ثابت با زبانِ جاری ═══════════ */

export function updateToolsLang() {
  $("pwTitle").textContent = L("pwTitle");
  $("pwLenLbl").textContent = `${L("pwLenLbl")}: ${D($("pwLen").value)}`;
  $("pwNoAmbigLbl").textContent = L("pwNoAmbigLbl");
  $("pwCopy").textContent = L("pwCopy");
  $("pwNote").textContent = L("pwNote");
  $("qrTitle").textContent = L("qrTitle");
  $("qrSub").textContent = L("qrSub");
  $("btnQr").textContent = L("qrBtn");
  $("qrDownload").textContent = L("qrDownload");
  $("tcTitle").textContent = L("tcTitle");
  $("tcSub").textContent = L("tcSub");
  $("tcClear").textContent = L("tcClear");
  $("backupTitle").textContent = L("backupTitle");
  $("btnBackupExport").textContent = L("backupExport");
  $("btnBackupImport").textContent = L("backupImport");
  $("backupHint").textContent = L("backupHint");
}
