export interface City { id: string; ar: string; en: string; countryAr: string; countryEn: string; lat: number; lng: number; tz: number; method: string; }

export const CITIES: City[] = [
  { id: "makkah", ar: "مكة المكرمة", en: "Makkah", countryAr: "السعودية", countryEn: "Saudi Arabia", lat: 21.3891, lng: 39.8579, tz: 3, method: "makkah" },
  { id: "madinah", ar: "المدينة المنورة", en: "Madinah", countryAr: "السعودية", countryEn: "Saudi Arabia", lat: 24.5247, lng: 39.5692, tz: 3, method: "makkah" },
  { id: "riyadh", ar: "الرياض", en: "Riyadh", countryAr: "السعودية", countryEn: "Saudi Arabia", lat: 24.7136, lng: 46.6753, tz: 3, method: "makkah" },
  { id: "jeddah", ar: "جدة", en: "Jeddah", countryAr: "السعودية", countryEn: "Saudi Arabia", lat: 21.4858, lng: 39.1925, tz: 3, method: "makkah" },
  { id: "dammam", ar: "الدمام", en: "Dammam", countryAr: "السعودية", countryEn: "Saudi Arabia", lat: 26.4207, lng: 50.0888, tz: 3, method: "makkah" },
  { id: "dubai", ar: "دبي", en: "Dubai", countryAr: "الإمارات", countryEn: "UAE", lat: 25.2048, lng: 55.2708, tz: 4, method: "uae" },
  { id: "abudhabi", ar: "أبوظبي", en: "Abu Dhabi", countryAr: "الإمارات", countryEn: "UAE", lat: 24.4539, lng: 54.3773, tz: 4, method: "uae" },
  { id: "doha", ar: "الدوحة", en: "Doha", countryAr: "قطر", countryEn: "Qatar", lat: 25.2854, lng: 51.531, tz: 3, method: "qatar" },
  { id: "kuwait", ar: "مدينة الكويت", en: "Kuwait City", countryAr: "الكويت", countryEn: "Kuwait", lat: 29.3759, lng: 47.9774, tz: 3, method: "kuwait" },
  { id: "manama", ar: "المنامة", en: "Manama", countryAr: "البحرين", countryEn: "Bahrain", lat: 26.2285, lng: 50.586, tz: 3, method: "qatar" },
  { id: "muscat", ar: "مسقط", en: "Muscat", countryAr: "عمان", countryEn: "Oman", lat: 23.588, lng: 58.3829, tz: 4, method: "uae" },
  { id: "cairo", ar: "القاهرة", en: "Cairo", countryAr: "مصر", countryEn: "Egypt", lat: 30.0444, lng: 31.2357, tz: 2, method: "egypt" },
  { id: "alex", ar: "الإسكندرية", en: "Alexandria", countryAr: "مصر", countryEn: "Egypt", lat: 31.2001, lng: 29.9187, tz: 2, method: "egypt" },
  { id: "amman", ar: "عمّان", en: "Amman", countryAr: "الأردن", countryEn: "Jordan", lat: 31.9539, lng: 35.9106, tz: 3, method: "mwl" },
  { id: "jerusalem", ar: "القدس", en: "Jerusalem", countryAr: "فلسطين", countryEn: "Palestine", lat: 31.7683, lng: 35.2137, tz: 2, method: "mwl" },
  { id: "damascus", ar: "دمشق", en: "Damascus", countryAr: "سوريا", countryEn: "Syria", lat: 33.5138, lng: 36.2765, tz: 3, method: "mwl" },
  { id: "beirut", ar: "بيروت", en: "Beirut", countryAr: "لبنان", countryEn: "Lebanon", lat: 33.8938, lng: 35.5018, tz: 2, method: "mwl" },
  { id: "baghdad", ar: "بغداد", en: "Baghdad", countryAr: "العراق", countryEn: "Iraq", lat: 33.3152, lng: 44.3661, tz: 3, method: "mwl" },
  { id: "khartoum", ar: "الخرطوم", en: "Khartoum", countryAr: "السودان", countryEn: "Sudan", lat: 15.5007, lng: 32.5599, tz: 2, method: "mwl" },
  { id: "tunis", ar: "تونس", en: "Tunis", countryAr: "تونس", countryEn: "Tunisia", lat: 36.8065, lng: 10.1815, tz: 1, method: "mwl" },
  { id: "algiers", ar: "الجزائر", en: "Algiers", countryAr: "الجزائر", countryEn: "Algeria", lat: 36.7538, lng: 3.0588, tz: 1, method: "mwl" },
  { id: "rabat", ar: "الرباط", en: "Rabat", countryAr: "المغرب", countryEn: "Morocco", lat: 34.0209, lng: -6.8416, tz: 1, method: "mwl" },
  { id: "casa", ar: "الدار البيضاء", en: "Casablanca", countryAr: "المغرب", countryEn: "Morocco", lat: 33.5731, lng: -7.5898, tz: 1, method: "mwl" },
  { id: "tripoli", ar: "طرابلس", en: "Tripoli", countryAr: "ليبيا", countryEn: "Libya", lat: 32.8872, lng: 13.1913, tz: 2, method: "mwl" },
  { id: "istanbul", ar: "إسطنبول", en: "Istanbul", countryAr: "تركيا", countryEn: "Türkiye", lat: 41.0082, lng: 28.9784, tz: 3, method: "mwl" },
  { id: "jakarta", ar: "جاكرتا", en: "Jakarta", countryAr: "إندونيسيا", countryEn: "Indonesia", lat: -6.2088, lng: 106.8456, tz: 7, method: "mwl" },
  { id: "kl", ar: "كوالالمبور", en: "Kuala Lumpur", countryAr: "ماليزيا", countryEn: "Malaysia", lat: 3.139, lng: 101.6869, tz: 8, method: "singapore" },
  { id: "singapore", ar: "سنغافورة", en: "Singapore", countryAr: "سنغافورة", countryEn: "Singapore", lat: 1.3521, lng: 103.8198, tz: 8, method: "singapore" },
  { id: "karachi", ar: "كراتشي", en: "Karachi", countryAr: "باكستان", countryEn: "Pakistan", lat: 24.8607, lng: 67.0011, tz: 5, method: "karachi" },
  { id: "lahore", ar: "لاهور", en: "Lahore", countryAr: "باكستان", countryEn: "Pakistan", lat: 31.5204, lng: 74.3587, tz: 5, method: "karachi" },
  { id: "delhi", ar: "نيودلهي", en: "New Delhi", countryAr: "الهند", countryEn: "India", lat: 28.6139, lng: 77.209, tz: 5.5, method: "karachi" },
  { id: "dhaka", ar: "دكا", en: "Dhaka", countryAr: "بنغلاديش", countryEn: "Bangladesh", lat: 23.8103, lng: 90.4125, tz: 6, method: "karachi" },
  { id: "tehran", ar: "طهران", en: "Tehran", countryAr: "إيران", countryEn: "Iran", lat: 35.6892, lng: 51.389, tz: 3.5, method: "tehran" },
  { id: "london", ar: "لندن", en: "London", countryAr: "بريطانيا", countryEn: "UK", lat: 51.5074, lng: -0.1278, tz: 0, method: "mwl" },
  { id: "paris", ar: "باريس", en: "Paris", countryAr: "فرنسا", countryEn: "France", lat: 48.8566, lng: 2.3522, tz: 1, method: "mwl" },
  { id: "berlin", ar: "برلين", en: "Berlin", countryAr: "ألمانيا", countryEn: "Germany", lat: 52.52, lng: 13.405, tz: 1, method: "mwl" },
  { id: "nyc", ar: "نيويورك", en: "New York", countryAr: "أمريكا", countryEn: "USA", lat: 40.7128, lng: -74.006, tz: -5, method: "isna" },
  { id: "toronto", ar: "تورونتو", en: "Toronto", countryAr: "كندا", countryEn: "Canada", lat: 43.6532, lng: -79.3832, tz: -5, method: "isna" },
  { id: "sanaa", ar: "صنعاء", en: "Sanaa", countryAr: "اليمن", countryEn: "Yemen", lat: 15.3694, lng: 44.191, tz: 3, method: "mwl" },
  { id: "doha2", ar: "نواكشوط", en: "Nouakchott", countryAr: "موريتانيا", countryEn: "Mauritania", lat: 18.0858, lng: -15.9785, tz: 0, method: "mwl" },
];

export function suggestMethodFor(lat: number, lng: number): string {
  if (lat > 19 && lat < 24 && lng > 37 && lng < 43) return "makkah";
  if (lat > 28 && lat < 33 && lng > 29 && lng < 33) return "egypt";
  if (lat > 23 && lat < 27 && lng > 50 && lng < 57) return "uae";
  return "mwl";
}
