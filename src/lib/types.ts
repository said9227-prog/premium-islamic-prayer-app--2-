export type AsrJuristic = "shafi" | "hanafi";
export type MethodId = "makkah"|"mwl"|"egypt"|"karachi"|"isna"|"kuwait"|"qatar"|"uae"|"singapore"|"tehran"|"manual";
export interface MethodParams { id: MethodId; fajrAngle: number; ishaAngle: number; ishaIntervalMin: number; maghribAngle: number; maghribOffsetMin: number; dhuhrOffsetMin: number; }
export interface PrayerAdjust { fajr: number; dhuhr: number; asr: number; maghrib: number; isha: number; sunrise?: number; }
