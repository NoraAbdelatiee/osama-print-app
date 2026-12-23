# دليل ربط Firebase (Auth + Firestore) — مركز أسامة للطباعة والتصوير

بعد تنفيذ هذه الخطوات (تستغرق حوالي 5 دقائق ومجانية بالكامل ضمن خطة Spark):
- أي تعديل في الأسعار أو رسوم التوصيل أو النقاط من **لوحة المركز** على موبايلك سيظهر **فوراً عند كل العملاء**.
- أي عميل سيسجّل دخول بحساب **Google الرسمي** وستُحفظ طلباته وعناوينه ونقاطه أونلاين.
- **لوحة الإدارة** ستكون محمية من سيرفر Google نفسه لصالح إيميلك فقط: `noraabdelatiee@gmail.com`.

---

## الخطوة 1: إنشاء مشروع Firebase
1. افتحي [Firebase Console](https://console.firebase.google.com/) وسجّلي دخول بحساب Google الخاص بك.
2. اضغطي **Add project / إنشاء مشروع**.
3. اكتبي اسم المشروع (مثلاً: `osama-print-center`) واضغطي **Continue** ثم **Create project**.

## الخطوة 2: تفعيل تسجيل الدخول بحساب Google
1. من القائمة الجانبية: **Build → Authentication → Get started**.
2. من تبويب **Sign-in method** اختاري **Google**.
3. فعّلي زر **Enable**، اختاري إيميل الدعم (`noraabdelatiee@gmail.com`)، واضغطي **Save**.
4. انتقلي إلى تبويب **Settings → Authorized domains** وتأكدي من إضافة دومين الموقع:
   ```
   noraabdelatiee.github.io
   ```

## الخطوة 3: إنشاء قاعدة بيانات Firestore
1. من القائمة الجانبية: **Build → Firestore Database → Create database**.
2. اختاري أقرب موقع للسيرفر (مثلاً `eur3` أوروبا) واضغطي **Next**.
3. اختاري **Start in production mode** ثم **Create**.
4. افتحي تبويب **Rules**، وانسخي محتوى ملف [`firestore.rules`](firestore.rules) بالكامل والصقيه هناك، ثم اضغطي **Publish**.

## الخطوة 4: نسخ `firebaseConfig` إلى التطبيق
1. اضغطي أيقونة الترس أعلى يسار Firebase Console → **Project settings**.
2. انزلي لقسم **Your apps** واضغطي أيقونة الويب **`</>`**.
3. اكتبي اسم التطبيق (مثلاً: `osama-web`) واضغطي **Register app**.
4. سيظهر لك كود مثل:
   ```js
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "osama-print-center.firebaseapp.com",
     projectId: "osama-print-center",
     storageBucket: "osama-print-center.firebasestorage.app",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef"
   };
   ```
5. افتحي ملف [`firebase-config.js`](firebase-config.js) في مستودع GitHub (`NoraAbdelatiee/osama-print-app`) واضغطي **Edit**، وضعي نفس القيم داخل `window.OSAMA_FIREBASE_CONFIG = { ... }`, ثم اضغطي **Commit changes**.

## الخطوة 5: اختبار التفعيل!
1. انتظري دقيقة واحدة حتى يعيد GitHub Pages النشر.
2. افتحي [التطبيق المباشر](https://noraabdelatiee.github.io/osama-print-app/).
3. اضغطي **دخول** — سيفتح تسجيل الدخول الرسمي بـ **Google**.
4. ادخلي بإيميل **`noraabdelatiee@gmail.com`** → افتحي **لوحة المركز** (ستجدين شارة **`متصل بـ Firebase لايف`**).
5. عدّلي أي سعر واضغطي **حفظ الإعدادات** — وسيتحدث تلقائياً عند كل عميل في نفس اللحظة!
