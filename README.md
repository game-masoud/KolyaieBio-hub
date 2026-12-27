# KolyaieBio Link Hub (`kolyaiebio.ir`)

سایت معرفی و دسترسی سریع (Link-in-Bio) برند آموزشی **@KolyaieBio** — طراحی‌شده به‌صورت کاملاً استاتیک، سریع و بهینه برای شبکه‌های موبایل ایران (بدون نیاز به Build، بدون CDN خارجی و با فونت محلی `Vazirmatn`).

## ساختار فایل‌ها
- `index.html` — ساختار اصلی صفحه و متاتگ‌های سئو / Open Graph
- `assets/css/styles.css` — استایل‌های تم سرمه‌ای/طلایی (با قابلیت تغییر به تم روشن)
- `assets/js/app.js` — رندر داینامیک محتوا از JSON، کپی لینک و مودال QR
- `assets/js/qrcode.js` — تولید محلی QR Code با خروجی SVG و PNG (بدون کتابخانه خارجی)
- `assets/fonts/Vazirmatn-Variable.woff2` — فونت متغیر وزیرمتن (نسخه محلی، ~111 KB)
- `assets/images/avatar.svg` — لوگوی موقت مونوگرام `KB` (قابل جایگزینی با `avatar.jpg`)
- `assets/images/og-cover.png` — تصویر پیش‌نمایش اشتراک‌گذاری در تلگرام و واتساپ (1200×630)
- `data/links.json` — **منبع واحد داده‌ها (Single Source of Truth)**
- `CNAME` و `.nojekyll` — تنظیمات آماده برای GitHub Pages

## ویرایش لینک‌ها در ۵ ثانیه
تمام متن‌ها، لینک‌ها، بج‌ها (`جدید` / `رایگان`) و دسته‌بندی‌ها تنها از داخل فایل `data/links.json` خوانده می‌شوند. پس از ویرایش و commit، سایت به‌صورت خودکار به‌روزرسانی می‌شود.

برای جایگزینی عکس پروفایل، فایل `assets/images/avatar.jpg` را اضافه کنید و مقدار `profile.avatar` در `data/links.json` را به `"assets/images/avatar.jpg"` تغییر دهید.
