import { useState } from "react";
import { GitBranch, Copy, Check, Download, FolderTree, Hammer, FileCheck2, TriangleAlert, ShieldCheck } from "lucide-react";

export const BUILD_YML = `name: Android Build CI

on:
  push:
    branches: [ "main", "master" ]

  pull_request:
    branches: [ "main", "master" ]

jobs:
  build:
    name: Build Android APK
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          java-version: '17'
          distribution: 'zulu'
          cache: gradle

      - name: Setup Gradle
        uses: gradle/actions/setup-gradle@v4

      - name: Make gradlew executable
        run: chmod +x gradlew || true

      - name: Ensure Gradle wrapper jar (self-healing)
        run: |
          if [ ! -f gradle/wrapper/gradle-wrapper.jar ]; then
            echo "Wrapper jar missing from checkout — bootstrapping official Gradle 8.7 wrapper..."
            mkdir -p gradle/wrapper
            curl -fsSL --retry 3 -o gradle/wrapper/gradle-wrapper.jar \\
              https://raw.githubusercontent.com/gradle/gradle/v8.7.0/gradle/wrapper/gradle-wrapper.jar || \\
            curl -fsSL --retry 3 -o gradle/wrapper/gradle-wrapper.jar \\
              https://github.com/gradle/gradle/raw/v8.7.0/gradle/wrapper/gradle-wrapper.jar
          fi
          test -f gradle/wrapper/gradle-wrapper.jar
          SIZE=$(stat -c%s gradle/wrapper/gradle-wrapper.jar)
          if [ "$SIZE" -lt 40000 ]; then echo "Wrapper jar too small ($SIZE bytes) — invalid download"; exit 1; fi
          unzip -l gradle/wrapper/gradle-wrapper.jar | grep -q "org/gradle/wrapper/GradleWrapperMain.class"
          echo "Wrapper jar OK ($SIZE bytes)"

      - name: Generate debug.keystore if missing
        run: |
          if [ ! -f debug.keystore ]; then
            keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
          fi

      - name: Build Debug APK
        run: |
          ./gradlew assembleDebug --stacktrace --no-daemon --no-configuration-cache || \\
          (sleep 5 && ./gradlew assembleDebug --stacktrace --no-daemon --no-configuration-cache)

      - name: Verify APK exists
        run: test -f app/build/outputs/apk/debug/app-debug.apk

      - name: Upload Debug APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: smartcamera-APK
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`;

const TREE = `repo-root/  ← ارفع المحتويات إلى جذر المستودع مباشرة
├── .github/workflows/build.yml   ← ذاتي الإصلاح (يجلب الـ jar إن فُقد)
├── .gitignore                    ← يحمي gradle-wrapper.jar من التجاهل
├── settings.gradle.kts           ← في الجذر بجانب .github
├── build.gradle.kts · gradle.properties
├── gradlew                       ← يُصلح نفسه تلقائياً عند نقص الـ jar
├── gradle/wrapper/gradle-wrapper.jar (Gradle 8.7 رسمي)
└── app/
    ├── build.gradle.kts
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/premium/prayertimes/
        │   ├── MainActivity.kt · PrayerApp.kt
        │   ├── data/ (Room + DataStore)
        │   ├── domain/engine/ (Prayer + Qibla + Hijri)
        │   ├── presentation/ (Compose + Theme)
        │   ├── service/ (Alarm + Receiver + Boot)
        │   └── location/ · navigation/ · di/
        └── res/ (values, drawable)`;

export default function Github({ lang, dark }: { lang: string; dark: boolean }) {
  const ar = lang === "ar";
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(BUILD_YML); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* noop */ }
  };
  const card = dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10";
  return (
    <div className="anim-fadeUp space-y-3">
      <div className={`rounded-3xl p-5 text-center ${card} shadow-xl relative overflow-hidden`}>
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="relative">
          <span className="gold-btn mx-auto flex h-14 w-14 items-center justify-center rounded-2xl"><GitBranch className="h-7 w-7" /></span>
          <h3 className={`mt-2 font-head text-lg font-black ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "بناء APK عبر GitHub Actions" : "APK via GitHub Actions"}</h3>
          <span className="mx-auto mt-2 inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-black text-amber-300"><TriangleAlert className="h-3.5 w-3.5" /> PENDING — AWAITING GITHUB ACTIONS</span>
          <p className={`mx-auto mt-2 max-w-[340px] text-[11px] leading-relaxed ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>
            {ar ? "لا يُبنى APK داخل هذه الصفحة. ارفع المشروع إلى GitHub وسيبنيه الـ Runner السحابي تلقائياً ثم حمّله من Artifacts." : "APK builds only on GitHub cloud runner after you push."}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <a href="./premium-prayer-android.zip" download className="gold-btn flex items-center justify-center gap-1 rounded-2xl py-3 font-head text-xs font-black"><Download className="h-4 w-4" /> {ar ? "تحميل مشروع الأندرويد ZIP" : "Download Android ZIP"}</a>
            <button onClick={copy} className={`flex items-center justify-center gap-1 rounded-2xl py-3 font-head text-xs font-black ${dark ? "bg-black/30 text-[#D6B56D] gold-border-soft" : "bg-[#F5F0E5] text-[#12483D] border border-[#12483D]/15"}`}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {copied ? (ar ? "تم النسخ" : "Copied") : "build.yml"}
            </button>
          </div>
        </div>
      </div>

      {/* self-healing fix notice */}
      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <h4 className={`flex items-center gap-2 font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>
          <ShieldCheck className="h-4 w-4 text-emerald-400" /> {ar ? "إصلاح ذاتي — لم يعد الـ jar عائقاً" : "Self-healing — missing jar no longer blocks"}
        </h4>
        <p className={`mt-1.5 text-[11px] leading-relaxed ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>
          {ar
            ? "فشل التشغيل السابق لأن gradle-wrapper.jar لم يُرفع إلى المستودع (واجهة GitHub قد تتخطى الملفات الثنائية). الآن طبقتا حماية: خطوة في الـ Workflow وgradlew نفسه يجلبان الملف الرسمي تلقائياً عند غيابه ويتحققان من سلامته — حتى لو رُفع المشروع بدون الملف الثنائي فسيُبنى بنجاح."
            : "The previous run failed because gradle-wrapper.jar was not uploaded. Two layers now auto-fetch and verify the official jar when missing — the build succeeds even if the binary was skipped during upload."}
        </p>
      </div>

      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <h4 className={`flex items-center gap-2 font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Hammer className="h-4 w-4 text-[#D6B56D]" /> {ar ? "خطوات الرفع اليدوي (3 دقائق)" : "Manual upload steps"}</h4>
        <ol className={`mt-2 space-y-2 text-xs leading-relaxed ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/80"}`}>
          <li className="flex gap-2"><span className="gold-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black">1</span>{ar ? "حمّل ZIP وفك ضغطه، ثم ارفع محتوياته إلى جذر المستودع مباشرة (settings.gradle.kts بجانب .github — وليس داخل مجلد فرعي) على فرع main. يُفضّل الرفع عبر git push أو GitHub Desktop لضمان وصول الملفات الثنائية." : "Download ZIP, extract, upload contents to the repo ROOT on main. Prefer git push / GitHub Desktop so binaries are included."}</li>
          <li className="flex gap-2"><span className="gold-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black">2</span>{ar ? "بعد الـ Push يعمل Android Build CI تلقائياً: يتحقق من الـ wrapper (ويجلبه إن لزم) ثم JDK 17 + assembleDebug عبر Gradle 8.7." : "Push triggers Android Build CI: verifies/bootstraps the wrapper, then JDK 17 + assembleDebug via Gradle 8.7."}</li>
          <li className="flex gap-2"><span className="gold-btn flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black">3</span>{ar ? "من صفحة المستودع: Actions ← Android Build CI ← آخر تشغيل ناجح ← Artifacts ← smartcamera-APK." : "Repo → Actions → Android Build CI → Artifacts → smartcamera-APK."}</li>
        </ol>
        <div className="mt-2 flex items-center gap-2 rounded-2xl bg-sky-500/10 p-2.5 text-[11px] text-sky-200">
          <FileCheck2 className="h-4 w-4 shrink-0" />
          <span className={dark ? "" : "!text-sky-900"}>{ar ? "اسم الـ Artifact ثابت: smartcamera-APK والمسار app/build/outputs/apk/debug/app-debug.apk — لا تغيّرهما." : "Artifact name: smartcamera-APK — keep it unchanged."}</span>
        </div>
      </div>

      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <h4 className={`flex items-center gap-2 font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><FolderTree className="h-4 w-4 text-[#D6B56D]" /> repo-root/</h4>
        <pre className={`nice-scroll mt-2 overflow-x-auto rounded-2xl p-3 text-[10px] leading-relaxed ${dark ? "bg-black/40 text-[#B8C9BE]" : "bg-[#082C26] text-[#B8C9BE]"}`} dir="ltr">{TREE}</pre>
      </div>

      <div className={`rounded-3xl p-4 ${card} shadow`}>
        <div className="mb-2 flex items-center justify-between">
          <h4 className={`font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} dir="ltr">.github/workflows/build.yml</h4>
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">YAML ✓</span>
        </div>
        <pre className={`nice-scroll max-h-72 overflow-auto rounded-2xl p-3 text-[10px] leading-relaxed ${dark ? "bg-black/40 text-[#B8C9BE]" : "bg-[#082C26] text-[#B8C9BE]"}`} dir="ltr">{BUILD_YML}</pre>
      </div>
    </div>
  );
}
