import type { MethodId, MethodParams } from "./types";

export const METHODS: Record<MethodId, MethodParams & { ar: string; en: string; noteAr: string }> = {
  makkah: { id: "makkah", fajrAngle: 18.5, ishaAngle: 0, ishaIntervalMin: 90, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "أم القرى — مكة المكرمة", en: "Umm al-Qura, Makkah", noteAr: "الفجر 18.5° والعشاء بعد المغرب بـ 90 دقيقة" },
  mwl: { id: "mwl", fajrAngle: 18, ishaAngle: 17, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "رابطة العالم الإسلامي", en: "Muslim World League", noteAr: "الفجر 18° والعشاء 17°" },
  egypt: { id: "egypt", fajrAngle: 19.5, ishaAngle: 17.5, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "الهيئة المصرية العامة للمساحة", en: "Egyptian Authority", noteAr: "الفجر 19.5° والعشاء 17.5°" },
  karachi: { id: "karachi", fajrAngle: 18, ishaAngle: 18, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "جامعة العلوم الإسلامية — كراتشي", en: "Karachi University", noteAr: "الفجر 18° والعشاء 18°" },
  isna: { id: "isna", fajrAngle: 15, ishaAngle: 15, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "أمريكا الشمالية ISNA", en: "ISNA", noteAr: "الفجر 15° والعشاء 15°" },
  kuwait: { id: "kuwait", fajrAngle: 18, ishaAngle: 17.5, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "دولة الكويت", en: "Kuwait", noteAr: "الفجر 18° والعشاء 17.5°" },
  qatar: { id: "qatar", fajrAngle: 18, ishaAngle: 0, ishaIntervalMin: 90, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "دولة قطر", en: "Qatar", noteAr: "الفجر 18° والعشاء بعد المغرب بـ 90 دقيقة" },
  uae: { id: "uae", fajrAngle: 18.2, ishaAngle: 18.2, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "الإمارات", en: "UAE", noteAr: "الفجر 18.2° والعشاء 18.2°" },
  singapore: { id: "singapore", fajrAngle: 20, ishaAngle: 18, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "سنغافورة MUIS", en: "Singapore", noteAr: "الفجر 20° والعشاء 18°" },
  tehran: { id: "tehran", fajrAngle: 17.7, ishaAngle: 14, ishaIntervalMin: 0, maghribAngle: 4.5, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "طهران — الجيوفيزياء", en: "Tehran", noteAr: "الفجر 17.7° والمغرب 4.5° والعشاء 14°" },
  manual: { id: "manual", fajrAngle: 18, ishaAngle: 17, ishaIntervalMin: 0, maghribAngle: 0, maghribOffsetMin: 0, dhuhrOffsetMin: 0, ar: "حساب مخصص", en: "Custom", noteAr: "زوايا وتعديلات يدوية بالكامل" },
};
