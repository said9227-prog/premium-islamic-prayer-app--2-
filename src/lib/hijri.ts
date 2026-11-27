export const HIJRI_AR = ["محرم","صفر","ربيع الأول","ربيع الثاني","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
export const HIJRI_EN = ["Muharram","Safar","Rabi I","Rabi II","Jumada I","Jumada II","Rajab","Shaban","Ramadan","Shawwal","Dhu Qadah","Dhu Hijjah"];
export interface HijriDate { y: number; m: number; d: number; }

function g2jd(y: number, m: number, d: number): number {
  if (m < 3) { y -= 1; m += 12; }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + b - 1524;
}

export function gregorianToHijri(g: Date, adj = 0): HijriDate {
  const d = new Date(g.getTime() + adj * 86400000);
  const jd = g2jd(d.getFullYear(), d.getMonth() + 1, d.getDate());
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const m = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * m) / 24);
  return { y: 30 * n + j - 30, m, d: day };
}

export function hijriToGregorian(hy: number, hm: number, hd: number): Date {
  const jd = hd + Math.ceil(29.5 * (hm - 1)) + (hy - 1) * 354 + Math.floor((3 + 11 * hy) / 30) + 1948439.5;
  const z = Math.floor(jd + 0.5);
  const f = jd + 0.5 - z;
  let a = z;
  if (z >= 2299161) { const al = Math.floor((z - 1867216.25) / 36524.25); a = z + 1 + al - Math.floor(al / 4); }
  const b = a + 1524, c = Math.floor((b - 122.1) / 365.25), dd = Math.floor(365.25 * c), e = Math.floor((b - dd) / 30.6001);
  const day = b - dd - Math.floor(30.6001 * e) + f;
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  return new Date(year, month - 1, Math.floor(day));
}

export function hijriMonthLength(hy: number, hm: number): number {
  const leap = (((11 * hy) + 14) % 30) < 11;
  if (hm === 12) return leap ? 30 : 29;
  return hm % 2 === 1 ? 30 : 29;
}

export function islamicEvent(hm: number, hd: number): string | null {
  if (hm === 1 && hd === 1) return "رأس السنة الهجرية";
  if (hm === 1 && hd === 10) return "يوم عاشوراء";
  if (hm === 3 && hd === 12) return "المولد النبوي الشريف";
  if (hm === 7 && hd === 27) return "ليلة الإسراء والمعراج";
  if (hm === 8 && hd === 15) return "ليلة النصف من شعبان";
  if (hm === 9 && hd === 1) return "أول أيام شهر رمضان";
  if (hm === 9 && hd === 27) return "تحري ليلة القدر";
  if (hm === 10 && hd === 1) return "عيد الفطر المبارك";
  if (hm === 12 && hd === 8) return "يوم التروية";
  if (hm === 12 && hd === 9) return "يوم عرفة";
  if (hm === 12 && hd === 10) return "عيد الأضحى المبارك";
  return null;
}
