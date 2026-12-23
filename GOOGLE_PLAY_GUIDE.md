# دليل رفع تطبيق مركز أسامة على Google Play (TWA)

تطبيق **مركز أسامة للطباعة والتصوير** جاهز الآن تقنيًا كـ **PWA** متوافق مع **Google Play** باستخدام تقنية **Trusted Web Activity (TWA)** عبر موقع **PWABuilder** (الأسهل وبدون برمجة).

---

## الخطوة 1: تجهيز التطبيق قبل المراجعة (مهم جدًا)

قبل إنشاء نسخة Google Play، تأكدي من نقطتين حتى لا يُرفض التطبيق أثناء مراجعة Google:

1. **ربط Firebase أولًا:** اتبعي [FIREBASE_SETUP.md](FIREBASE_SETUP.md) لتفعيل:
   - تسجيل الدخول الحقيقي بحساب Google
   - مزامنة الأسعار والطلبات والنقاط بين الأجهزة
   - *(ميزة إضافية مهمة جدًا)*: تفعيل **Firebase Hosting** المجاني داخل نفس المشروع يمنحك رابطًا رئيسيًا مثل `https://osama-print-center.web.app/` يقبل ملف `/.well-known/assetlinks.json` مباشرة لإخفاء شريط المتصفح داخل تطبيق أندرويد!
2. **طريقة الدفع بالبطاقة:** حاليًا خيار `بطاقة ميزة / ائتمان (تجريبي)` واجهة تجريبية فقط. يُنصح قبل إرسال التطبيق لمراجعة Google Play إما ربط بوابة دفع حقيقية (Paymob / Fawry) أو إخفاؤه مؤقتًا والاكتفاء بـ **InstaPay** و**الدفع عند الاستلام**.

---

## الخطوة 2: إنشاء ملف التطبيق (`.aab`) مجانًا عبر PWABuilder

1. افتحي الموقع: https://www.pwabuilder.com
2. أدخلي رابط التطبيق المباشر:
   - الرابط الحالي: `https://noraabdelatiee.github.io/osama-print-app/`
   - *(أو رابط Firebase Hosting / الدومين الخاص لو فعّلتيه)*
3. اضغطي **Start** ثم اختاري **Package for stores → Android → Generate Package**.
4. استخدمي هذه الإعدادات المقترحة:
   - **Package ID:** `com.osamaprint.app`
   - **App name:** `مركز أسامة للطباعة`
   - **Signing key:** اختاري **Create new**
5. اضغطي **Download Package** لتحميل ملف ZIP يحتوي على:
   - **`app-release-bundle.aab`** ← الملف الذي يُرفع على Google Play Console
   - **`app-release-signed.apk`** ← للتجربة المباشرة على موبايلك الأندرويد
   - **`assetlinks.json`** ← لإخفاء شريط المتصفح أعلى التطبيق
   - **`signing.keystore` وكلمة المرور** ← احتفظي بها في مكان آمن جدًا (مهمة لكل تحديث مستقبلي!)

---

## الخطوة 3: إخفاء شريط المتصفح داخل التطبيق (`assetlinks.json`)

لكي يفتح التطبيق بملء الشاشة كتطبيق أندرويد أصلي بدون شريط عنوان Chrome:

- يقرأ أندرويد الملف من **جذر الدومين (Origin Root)**: `/.well-known/assetlinks.json`.
- **انتبهي لنقطة مهمة مع GitHub Pages:**
  - الرابط الحالي `https://noraabdelatiee.github.io/osama-print-app/` فرعي، لذا أندرويد يبحث عن الملف هنا:
    `https://noraabdelatiee.github.io/.well-known/assetlinks.json`
    (وليس داخل `/osama-print-app/.well-known/`).
  - **الحل (اختاري واحدًا):**
    1. **الأفضل:** استضافة التطبيق على **Firebase Hosting** المجاني (أو دومين خاص)، ووضع `assetlinks.json` داخل `.well-known/assetlinks.json` في جذر المشروع.
    2. **أو على GitHub Pages:** إنشاء مستودع عام جديد باسم `NoraAbdelatiee.github.io`، ووضع ملف `.well-known/assetlinks.json` فيه **مع ملف فارغ اسمه `.nojekyll`** في الجذر حتى لا يتجاهل GitHub المجلد الذي يبدأ بنقطة.
- بعد رفع `.aab` على Google Play Console، انسخي بصمة **`SHA-256`** من:
  **Play Console → Release → Setup → App integrity → App signing key certificate**
  وأضيفيها داخل `assetlinks.json` في `sha256_cert_fingerprints`.

---

## الخطوة 4: إنشاء حساب مطوّر Google Play

1. افتحي: https://play.google.com/console/signup
2. سجلي بحساب Google الخاص بك (`noraabdelatiee@gmail.com`).
3. ادفعي رسوم التسجيل لمرة واحدة فقط: **$25 USD** ببطاقة دفع دولية (Visa / Mastercard).
4. أكملي توثيق الهوية (بطاقة الرقم القومي أو جواز السفر).

---

## الخطوة 5: تجهيز صفحة التطبيق على المتجر

- **اسم التطبيق:** `مركز أسامة للطباعة والتصوير`
- **وصف قصير (حتى 80 حرفًا):** `اطبع مستنداتك وصورك واطلب توصيلها لباب بيتك بسرعة من مركز أسامة.`
- **الأيقونة:** `assets/icon-512.png` (512×512 PNG — جاهزة بدون شفافية وبخلفية بيضاء نظيفة).
- **Feature Graphic:** صورة بمقاس `1024×500` PNG/JPG.
- **لقطات شاشة (Screenshots):** من 2 إلى 8 صور من التطبيق على الموبايل.
- **رابط سياسة الخصوصية (مطلوب):**
  `https://noraabdelatiee.github.io/osama-print-app/privacy.html`
- **بريد الدعم:** `noraabdelatiee@gmail.com` — **الهاتف:** `01061080300`

---

## الخطوة 6: رفع ملف `.aab` واجتياز الاختبار المغلق (سياسة Google الحالية)

> **سياسة Google للحسابات الشخصية الجديدة:**
> يجب تشغيل **اختبار مغلق (Closed Testing)** بمشاركة **12 مختبرًا على الأقل** (مستخدمين حقيقيين بأجهزة أندرويد) يبقون مشتركين لمدة **14 يومًا متواصلة** قبل فتح زر التقديم على **Production** (النشر العام للجميع).
> *(يفضّل دعوة 15–18 شخصًا من الأهل والأصدقاء والعملاء كهامش أمان لو خرج أحدهم خلال الـ 14 يومًا.)*

1. من Play Console اختاري **Create app** → اللغة العربية → **App** → **Free**.
2. املئي **Data safety** (توضيح جمع البريد الإلكتروني/العنوان/الهاتف/الملفات للطباعة والتوصيل، والاتصال مشفر HTTPS، مع إمكانية طلب حذف البيانات).
3. ادخلي **Testing → Closed testing → Create new release**.
4. ارفعي ملف **`app-release-bundle.aab`**.
5. أضيفي إيميلات 12+ شخصًا (أو Google Group) وشاركي معهم رابط الاختبار، وبعد 14 يومًا متواصلة اضغطي **Apply for production**.
