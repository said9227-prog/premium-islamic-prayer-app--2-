# Premium Islamic Prayer Times — Android Native (Kotlin + Compose)

تطبيق أندرويد أصلي: Kotlin + Jetpack Compose + Material3 + MVVM + Clean + Room + DataStore + AlarmManager + Media3.

## الرفع إلى GitHub وبناء APK (خارجي فقط)
1. أنشئ مستودعاً جديداً على GitHub.
2. ارفع **محتويات هذا المجلد** إلى فرع `main` (يتضمن `.github/workflows/build.yml`).
3. سيعمل Workflow **Android Build CI** تلقائياً (JDK 17 + `assembleDebug`).
4. حمّل الـ APK من: Actions ← Android Build CI ← Artifacts ← **smartcamera-APK**
   - المسار داخل الـ Runner: `app/build/outputs/apk/debug/app-debug.apk`

> الحالة قبل تشغيل الـ Workflow: **PENDING — AWAITING GITHUB ACTIONS**.
> لا يُبنى أي APK محلياً داخل بيئة الذكاء الاصطناعي.

## المزايا
- 11 طريقة حساب بمعاملات حقيقية (Adhan library) + مخصص + شافعي/حنفي + تعديلات دقائق.
- Offline-first: الحساب محلي دائماً؛ AlAdhan API اختياري للمقارنة فقط.
- أذان من ملفات الهاتف عبر SAF + صلاحية دائمة + صوت مستقل للفجر + تنبيهات دقيقة بـ AlarmManager + BootReceiver.
- قبلة (حساب جيوديسي + بوصلة)، تقويم هجري مدني، قرآن offline، أذكار + مسبحة.
