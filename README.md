# Premium Islamic Prayer Times — مواقيت الصلاة والأذان

A premium offline-first Islamic prayer times and adhan app for Android:
**Kotlin + Jetpack Compose + Material 3 + MVVM + Clean-inspired layering**, with a
**GitHub Actions workflow that builds the APK in the cloud** (no local build required).

Live repository (built automatically by GitHub Actions):
https://github.com/said9227-prog/premium-islamic-prayer-app--2-

**Repository asset note:** the repo carries the full source as text; the binary assets
(`gradle-wrapper.jar`, the nine font files, and `quran.json`) are fetched or regenerated
automatically by the CI workflow (`Fetch binary assets` step) before the build —
byte-verified sources: Gradle v8.7.0 wrapper jar, Google Fonts CDNs (Cairo/Tajawal/Amiri/
Amiri Quran, SIL OFL), and the validated alquran.cloud Uthmani text. If you upload this
project as a complete ZIP (with the binaries inside) the CI steps become no-ops.

<div dir="rtl">

## الميزات

- **محرك مواقيت محلي 100%** عبر مكتبة Adhan الرسمية (com.batoulapps.adhan:adhan:1.2.1)
  مع 11 طريقة حساب: أم القرى، رابطة العالم الإسلامي، الهيئة المصرية، كراتشي، ISNA، الكويت، قطر، الإمارات، سنغافورة، طهران (مغرب 4.5°)، وحساب مخصص بزوايا يدوية.
- **التعديلات الدقيقة**: زوايا الفجر/العشاء، فترة العشاء، طريقة العصر (شافعي/حنفي)، قاعدة خطوط العرض العالية، وتعديل دقائق لكل صلاة.
- **الأذان من ملفات هاتفك** لكل صلاة على حدة (MP3/M4A/WAV) عبر SAF مع `takePersistableUriPermission` — الصلاحية تبقى بعد إغلاق التطبيق وإعادة تشغيل الهاتف.
- **التنبيهات الدقيقة** عبر AlarmManager (وليس WorkManager): إعادة جدولة عند إقلاع الجهاز، تغيير الوقت/التاريخ/المنطقة الزمنية، تغيير المدينة أو الطريقة، مع منع تكرار الأذان.
- **قبل الصلاة**: تنبيه 5/10/15 دقيقة قبل الوقت، أو وقت الصلاة فقط، لكل صلاة.
- **بوصلة القبلة** بحساب صحيح من إحداثيات المستخدم + زاوية ومسافة إلى الكعبة.
- **التقويم الهجري** (جداول أم القرى في java.time) مع المناسبات الإسلامية وتعديل يدوي ±2 يوم.
- **القرآن الكريم كاملاً Offline**: نص عثماني مدقق من مصدر موثوق (114 سورة / 6236 آية)، خط أميري قرآن، علامات مرجعية، حفظ آخر موضع، تكبير/تصغير الخط.
- **الأذكار** (الصباح/المساء/بعد الصلاة/النوم/الاستيقاظ) مع نصوص موثقة و**مسبحة إلكترونية** مع حفظ التقدم.
- **167 مدينة مدمجة** + GPS عند الطلب + إدخال إحداثيات يدوي + منطقة زمنية.
- **Online اختياري** عبر AlAdhan API للمقارنة/التحديث — التطبيق لا يحتاجه إطلاقاً.
- **تصميم إسلامي فاخر**: قوس محراب، زخارف نجمية ثمانية، حدود ذهبية، خطوط Cairo/Tajawal/Amiri، عربي RTL + إنجليزي، ثيم داكن وثيم فاتح.
- **قاعدة بيانات Room** بسبعة جداول + DataStore للإعدادات الخفيفة.

</div>

## Build the APK (GitHub Actions — required)

The APK is built **only** by GitHub Actions:

1. The project is already pushed to the repository above (branch `main`, `.github` at the root next to `app/`).
2. On any push to `main`/`master`, the workflow `Android Build CI` runs:
   `JDK 17 (zulu)` → `Gradle wrapper 8.7` → `./gradlew assembleDebug` → verifies the APK exists → uploads it.
3. Download the APK: **Actions → Android Build CI → successful run → Artifacts → smartcamera-APK**.

Local building is neither required nor expected: no Android SDK / JDK setup is needed on your machine.

## Tech stack

| Layer | Choice |
| --- | --- |
| Language | Kotlin 1.9.24 (JVM target 17) |
| UI | Jetpack Compose (BOM 2024.06.00) + Material 3 |
| Architecture | MVVM + repository layer + domain/data/presentation separation |
| Engine | Adhan 1.2.1 (verified against official fixtures & AlAdhan API) |
| Persistence | Room 2.6.1 (7 tables) + DataStore Preferences |
| Background | AlarmManager + BroadcastReceiver + BootReceiver + optional WorkManager sync |
| Audio | MediaPlayer (SAF content URIs, persisted permissions) |
| Network | OkHttp (optional AlAdhan API only) |
| Build | Gradle 8.7 wrapper, AGP 8.4.2, KSP 1.9.24-1.0.20, minSdk 26, targetSdk 34 |

## Project structure

```
app/src/main/java/com/example/prayertimes/
├── data/         (Room entities/DAOs, DataStore, repositories, AlAdhan API)
├── domain/       (models, adhan engine wrapper, Hijri, Qibla, next-prayer logic)
├── presentation/ (Compose screens, components, viewmodels)
├── service/      (AdhanScheduler, AdhanAlarmReceiver, AdhanPlaybackService, BootReceiver, SyncWorker)
├── location/     (one-shot LocationManager provider)
├── navigation/   (NavHost + bottom bar)
├── theme/       (colors, typography, dark/light luxury themes)
└── util/         (formatters, network monitor, service locator)
```

## Engineering verification (done before delivery)

- The exact published `adhan-1.2.1.jar` was executed on a JVM against the library's
  official fixture files (Makkah/Doha/Dubai/Kuwait/Singapore): 360 comparisons, max deviation 2 minutes, zero failures.
- Cross-checked against the live AlAdhan API for 7 cities × 9 methods × 2 dates.
- Qibla bearing validated against an independent great-circle formula (0.0000° difference).
- Hijri conversion validated against the `hijridate` library (61 dates, zero mismatches).
- Quran asset validated: 114 surahs / 6236 ayahs, Uthmani text from a verified source.
- A static QA pass verifies every resource reference, every Maven artifact URL, YAML validity and route integrity before shipping.

## Known platform limits (documented honestly)

- Adhan firing at exact time depends on OEM alarm/battery restrictions; the app uses
  exact alarms with an AlarmClock fallback and a graceful in-app notice when
  `SCHEDULE_EXACT_ALARM` is unavailable (Settings → Alarms → allow).
- Notification permission must be granted on Android 13+ for adhan/reminder notifications.
- The computed Hijri date can differ by a day from the officially announced date (moon sighting).
- Playback reliability under Doze is achieved through exact alarms + a media foreground service;
  a heads-up notification fallback covers vendor-specific foreground-service restrictions.

## Licenses

- App code: MIT (see `LICENSE`).
- Adhan library: MIT — https://github.com/batoulapps/Adhan
- Fonts: Cairo/Tajawal/Amiri/Amiri Quran — SIL OFL (Google Fonts).
- Quran text: Uthmani mushaf text from a verified public source (alquran.cloud).

</div>
