<div dir="rtl">

# راهنمای انتشار روی GitHub (یک‌بار، ۵ دقیقه)

تمام زیرساخت آماده است؛ ریپو روی اکانت سازمانی **AnyToolir** منتشر می‌شود.

## پیش‌نیاز

- حساب GitHub با دسترسی به سازمان [AnyToolir](https://github.com/AnyToolir)
- [gh CLI](https://cli.github.com) نصب‌شده و لاگین (`gh auth login`) — یا push با https/ssh

## ۱) انتشار ریپو

از پوشهٔ ریشهٔ پروژه (`anytool/`):

```bash
git remote add origin https://github.com/AnyToolir/anytoolir.github.io.git
git push -u origin main
```

(ریپو `AnyToolir/anytoolir.github.io` را از قبل در github.com/organizations/AnyToolir/repositories/new
ساخته باشید — **بدون** README/LICENSE اولیه؛ یا با gh:
`gh repo create AnyToolir/anytoolir.github.io --public --source=. --push`)

## ۲) فعال‌سازی GitHub Pages (یک‌بار)

در مرورگر: **Settings → Pages → Build and deployment → Source: GitHub Actions** ✅

ورک‌فلوی `Deploy website to GitHub Pages` اجرا می‌شود و سایت در
`https://anytoolir.github.io/` بالا می‌آید (اولین بار ~۲ دقیقه).
از آن به بعد با هر push به `main` خودکار به‌روز می‌شود.

## ۳) اتصال دامنهٔ anytool.ir (اختیاری اما پیشنهادی)

1. **Settings → Pages → Custom domain** → `anytool.ir`
2. در پنل DNS دامنه:
   - رکورد A برای `@` به IPهای Pages:
     `185.199.108.153` · `185.199.109.153` · `185.199.110.153` · `185.199.111.153`
   - (یا رکورد CNAME برای `www` به `anytoolir.github.io`)
3. صبر کنید تا DNS فعال شود؛ GitHub خودش فایل `CNAME` را می‌سازد و «Enforce HTTPS» را روشن کنید.
4. `www.anytool.ir` را در DNS خود به `anytool.ir` ریدایرکت دائمی (۳۰۱) کنید.

از این پس سایت روی **https://anytool.ir** سرو می‌شود.

## ۴) ساخت APK اندروید + Release (برای کافه‌بازار)

```bash
git tag v0.1.0
git push --tags
```

ورک‌فلوی `Build Android APK` اجرا می‌شود و در بخش **Releases** ریپو:
- Release گرافیکی با اسکرین‌شات‌ها (از `.github/release-notes/v0.1.0.md`)
- `anytool-debug.apk` (قابل نصب مستقیم) و `anytool-release-unsigned.apk` (برای امضا با
  keystore خودتان — راهنمای کامل امضا و انتشار در کافه‌بازار: `android/README.md`)

## رفع اشکال

- **سایت بالا نیامد:** تب Actions ریپو را ببینید؛ ورک‌فلوی deploy باید سبز باشد.
- **Pages گزینهٔ GitHub Actions ندارد:** ریپو public است؟ نسخهٔ رایگان برای مخزن
  عمومی Pages کامل دارد.
- **APK ساخته نشد:** ورک‌فلوی android را از تب Actions دستی (Run workflow) اجرا کنید
  تا لاگ خطا را ببینید.
- **دامنه وصل نشد:** رکوردهای A را با `dig anytool.ir +short` چک کنید؛ تا TTL بگذرد.

</div>
