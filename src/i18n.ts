export const T = {
  appName: { ar: "مواقيت الصلاة والأذان", en: "Prayer Times & Adhan" },
  premium: { ar: "النسخة الفاخرة المميزة", en: "Premium Edition" },
  nextPrayer: { ar: "الصلاة القادمة", en: "Next prayer" },
  currentPrayer: { ar: "الحالية", en: "Current" },
  remaining: { ar: "المتبقي", en: "Remaining" },
  home: { ar: "الرئيسية", en: "Home" },
  qibla: { ar: "القبلة", en: "Qibla" },
  quran: { ar: "القرآن", en: "Quran" },
  azkar: { ar: "الأذكار", en: "Azkar" },
  calendar: { ar: "التقويم", en: "Calendar" },
  settings: { ar: "الإعدادات", en: "Settings" },
  city: { ar: "المدينة", en: "City" },
  offline: { ar: "دون إنترنت", en: "Offline" },
  online: { ar: "متصل", en: "Online" },
  localCalc: { ar: "حساب محلي", en: "Local" },
  apiSrc: { ar: "مصدر API", en: "API" },
  github: { ar: "GitHub و APK", en: "GitHub & APK" },
} as const;
export type Lang = "ar" | "en";
export const tr = (k: keyof typeof T, lang: string) => (T[k] as Record<string, string>)[lang] ?? (T[k] as Record<string, string>).ar;
