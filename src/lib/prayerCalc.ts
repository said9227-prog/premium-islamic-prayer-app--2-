import type { AsrJuristic, MethodParams, PrayerAdjust } from "./types";

export interface DayTimes { fajr: Date; sunrise: Date; dhuhr: Date; asr: Date; maghrib: Date; isha: Date; }
export type PrayerKey = "fajr" | "sunrise" | "dhuhr" | "asr" | "maghrib" | "isha";

export const PRAYER_META: Record<PrayerKey, { ar: string; en: string }> = {
  fajr: { ar: "الفجر", en: "Fajr" },
  sunrise: { ar: "الشروق", en: "Sunrise" },
  dhuhr: { ar: "الظهر", en: "Dhuhr" },
  asr: { ar: "العصر", en: "Asr" },
  maghrib: { ar: "المغرب", en: "Maghrib" },
  isha: { ar: "العشاء", en: "Isha" },
};

export const PRAYER_ORDER: PrayerKey[] = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
export const OBLIGATORY: PrayerKey[] = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;
const fixA = (a: number) => a - 360 * Math.floor(a / 360);
const fixH = (h: number) => h - 24 * Math.floor(h / 24);
const sn = (d: number) => Math.sin(d * D2R);
const cs = (d: number) => Math.cos(d * D2R);
const acs = (x: number) => R2D * Math.acos(Math.min(1, Math.max(-1, x)));
const asn = (x: number) => R2D * Math.asin(Math.min(1, Math.max(-1, x)));
const at2 = (y: number, x: number) => R2D * Math.atan2(y, x);
const act = (x: number) => R2D * Math.atan(1 / x);

function jDate(y: number, m: number, d: number): number {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPos(jd: number): { decl: number; eqt: number } {
  const D = jd - 2451545.0;
  const g = fixA(357.529 + 0.98560028 * D);
  const q = fixA(280.459 + 0.98564736 * D);
  const L = fixA(q + 1.915 * sn(g) + 0.02 * sn(2 * g));
  const e = 23.439 - 0.00000036 * D;
  let RA = fixH(at2(cs(e) * sn(L), cs(L)) / 15);
  const decl = asn(sn(e) * sn(L));
  return { decl, eqt: q / 15 - RA };
}

function hAngle(lat: number, decl: number, angle: number): number {
  return acs((sn(angle) - sn(lat) * sn(decl)) / (cs(lat) * cs(decl))) / 15;
}

export interface CalcOptions {
  method: MethodParams;
  asr: AsrJuristic;
  adjust: PrayerAdjust;
  customFajrAngle?: number;
  customIshaAngle?: number;
}

export function computeDayTimes(date: Date, lat: number, lng: number, tz: number, o: CalcOptions): DayTimes {
  const y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
  const jd = jDate(y, m, d);
  const { decl, eqt } = sunPos(jd);
  const noon = fixH(12 + tz - lng / 15 - eqt);
  const fA = o.customFajrAngle ?? o.method.fajrAngle;
  const iA = o.customIshaAngle ?? o.method.ishaAngle;
  const tF = hAngle(lat, decl, -fA);
  const tS = hAngle(lat, decl, -0.833);
  const tI = o.method.ishaIntervalMin > 0 ? 0 : hAngle(lat, decl, -iA);
  const tM = o.method.maghribAngle > 0 ? hAngle(lat, decl, -o.method.maghribAngle) : tS;
  const factor = o.asr === "hanafi" ? 2 : 1;
  const lad = Math.abs(lat - decl);
  const asrAlt = act(factor + 1 / Math.tan(lad * D2R));
  const tAsr = acs((sn(asrAlt) - sn(lat) * sn(decl)) / (cs(lat) * cs(decl))) / 15;
  const mk = (h: number) => new Date(new Date(y, m - 1, d, 0, 0, 0, 0).getTime() + fixH(h) * 3600 * 1000);
  let fajr = mk(noon - tF);
  let sunrise = mk(noon - tS);
  let dhuhr = mk(noon + (o.method.dhuhrOffsetMin || 0) / 60);
  let asr = mk(noon + tAsr);
  let maghrib = mk(noon + tM + (o.method.maghribOffsetMin || 0) / 60);
  let isha = o.method.ishaIntervalMin > 0 ? new Date(maghrib.getTime() + o.method.ishaIntervalMin * 60000) : mk(noon + tI);
  const a = o.adjust;
  fajr = new Date(fajr.getTime() + (a.fajr || 0) * 60000);
  dhuhr = new Date(dhuhr.getTime() + (a.dhuhr || 0) * 60000);
  asr = new Date(asr.getTime() + (a.asr || 0) * 60000);
  maghrib = new Date(maghrib.getTime() + (a.maghrib || 0) * 60000);
  isha = new Date(isha.getTime() + (a.isha || 0) * 60000);
  sunrise = new Date(sunrise.getTime() + (a.sunrise || 0) * 60000);
  return { fajr, sunrise, dhuhr, asr, maghrib, isha };
}

export function getNextPrayer(now: Date, t: DayTimes, tt: DayTimes): { key: PrayerKey; time: Date; current: PrayerKey | null } {
  const seq = [
    { key: "fajr" as PrayerKey, time: t.fajr },
    { key: "sunrise" as PrayerKey, time: t.sunrise },
    { key: "dhuhr" as PrayerKey, time: t.dhuhr },
    { key: "asr" as PrayerKey, time: t.asr },
    { key: "maghrib" as PrayerKey, time: t.maghrib },
    { key: "isha" as PrayerKey, time: t.isha },
    { key: "fajr" as PrayerKey, time: tt.fajr },
  ];
  for (let i = 0; i < seq.length - 1; i++) {
    if (now >= seq[i].time && now < seq[i + 1].time) return { key: seq[i + 1].key, time: seq[i + 1].time, current: seq[i].key };
  }
  if (now < seq[0].time) return { key: "fajr", time: t.fajr, current: "isha" };
  return { key: "fajr", time: tt.fajr, current: "isha" };
}

export function formatCountdown(ms: number): string {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return p(Math.floor(s / 3600)) + ":" + p(Math.floor((s % 3600) / 60)) + ":" + p(s % 60);
}

export function fmtTime(d: Date, lang: string): string {
  let h = d.getHours(); const m = d.getMinutes();
  const ampm = h >= 12 ? (lang === "ar" ? "م" : "PM") : (lang === "ar" ? "ص" : "AM");
  h = h % 12; if (h === 0) h = 12;
  const digits = (n: number) => String(n).padStart(2, "0");
  return lang === "ar" ? `${digits(h)}:${digits(m)} ${ampm}` : `${digits(h)}:${digits(m)} ${ampm}`;
}
