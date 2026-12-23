# تأمين متجر مكتبة الشروق على Cloudflare Pages

هذا الإعداد يحمي مسارات متجر الشروق فقط، ولا يغيّر ملفات أو مسارات المتاجر الأخرى.

## 1) نشر المشروع
- أنشئ Cloudflare Pages project واربط المستودع `asemitqan-cell/smart-growth-os-5.`.
- اختر الفرع `secure-al-shorouk-access` للاختبار أولاً.
- اجعل Root directory فارغاً (جذر المستودع)، Build command فارغاً، وBuild output directory هو `.`.
- بعد النشر، اختبر أن صفحة المتجر تعمل على المسار `/al-shorouk-stationery/`.

## 2) إعداد Cloudflare Access
من Cloudflare Zero Trust:
- أضف Self-hosted application على hostname الخاص بموقع Pages.
- أضف مسارين محميين: `/al-shorouk-stationery/*` و `/data/al-shorouk-catalogue.json`.
- أنشئ Allow policy واحدة فقط، واجعل Include = Emails = `asem.itqan@gmail.com`. لا تضف سياسة سماح عامة.
- فعّل التحقق بالبريد (One-time PIN) أو موفر الهوية الذي يستخدمه صاحب البريد.

## 3) متغيرات Pages المطلوبة
في Pages > Settings > Variables and Secrets، أضف لكل من Production وPreview:
- `CF_ACCESS_TEAM_DOMAIN`: نطاق فريق Zero Trust فقط، مثل `team-name.cloudflareaccess.com` (من دون https).
- `CF_ACCESS_AUD`: Application Audience (AUD) Tag من إعدادات تطبيق Access.

الكود يتحقق من توقيع JWT ومن issuer وaudience ووقت الصلاحية، ثم يطابق البريد المسموح به مرة أخرى.

## 4) الإغلاق النهائي للموقع القديم
بعد التأكد من أن نسخة Cloudflare محمية وتعمل:
- من GitHub repository Settings > Pages، أوقف GitHub Pages (Deploy from a branch / None) حتى لا تظل نسخة عامة قديمة متاحة.
- لا تحذف ملفات المتجر أو الكتالوج؛ ستظل محفوظة في المستودع وتُنشر عبر Cloudflare.

## مسارات الحماية
- `/al-shorouk-stationery/*`: صفحة المتجر ولوحة الإدارة والصور والأصول.
- `/data/al-shorouk-catalogue.json`: ملف بيانات المنتجات الذي تقرأه الصفحة.

**مهم:** لا تعتبر المتجر مقفولاً قبل إكمال إعداد Access وإيقاف GitHub Pages القديم. وجود middleware وحده لا يحمي نسخة GitHub Pages.
