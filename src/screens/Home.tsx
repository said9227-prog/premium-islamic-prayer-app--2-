import { MapPin, Wifi, WifiOff, MoonStar, Sunrise, Sun, Sunset, Moon, CloudSun, BellRing, BookOpen, Compass, CalendarDays, Settings2 } from "lucide-react";
import type { DayTimes, PrayerKey } from "../lib/prayerCalc";
import { PRAYER_META, PRAYER_ORDER, fmtTime, formatCountdown } from "../lib/prayerCalc";
import type { HijriDate } from "../lib/hijri";
import { HIJRI_AR, HIJRI_EN } from "../lib/hijri";

const ICONS: Record<PrayerKey, typeof Sunrise> = {
  fajr: MoonStar, sunrise: Sunrise, dhuhr: Sun, asr: CloudSun, maghrib: Sunset, isha: Moon,
};

export default function Home(p: {
  lang: string; dark: boolean; cityAr: string; cityEn: string; countryAr: string; countryEn: string;
  hijri: HijriDate; now: Date; times: DayTimes; nextKey: PrayerKey; nextTime: Date;
  current: PrayerKey | null; online: boolean; srcLabel: string; lastSync: string | null;
  onQibla: () => void; onQuran: () => void; onAzkar: () => void; onCal: () => void; onSettings: () => void;
}) {
  const ar = p.lang === "ar";
  const daysAr = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const daysEn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const remain = p.nextTime.getTime() - p.now.getTime();
  const NextIcon = ICONS[p.nextKey];

  return (
    <div className="anim-fadeUp space-y-4">
      {/* city + status */}
      <div className={`flex items-center justify-between rounded-3xl px-4 py-3 ${p.dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <div className="flex items-center gap-2">
          <span className="gold-btn flex h-9 w-9 items-center justify-center rounded-xl"><MapPin className="h-4 w-4" /></span>
          <div>
            <div className={`font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? p.cityAr : p.cityEn}</div>
            <div className={`text-[11px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? p.countryAr : p.countryEn} • {ar ? daysAr[p.now.getDay()] : daysEn[p.now.getDay()]} • {p.now.toLocaleDateString(ar ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" })}</div>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${p.online ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
            {p.online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {p.online ? (ar ? "متصل" : "Online") : (ar ? "دون إنترنت" : "Offline")}
          </span>
          <span className={`text-[10px] ${p.dark ? "text-[#B8C9BE]/70" : "text-[#12483D]/50"}`}>{p.srcLabel}</span>
        </div>
      </div>

      {/* hijri */}
      <div className={`flex items-center justify-center gap-2 rounded-2xl py-2 text-xs ${p.dark ? "text-[#D6B56D]" : "text-[#12483D]"}`}>
        <MoonStar className="h-4 w-4" />
        <span className="font-head font-bold">{p.hijri.d} {ar ? HIJRI_AR[p.hijri.m - 1] : HIJRI_EN[p.hijri.m - 1]} {p.hijri.y} {ar ? "هـ" : "AH"}</span>
      </div>

      {/* next prayer arch card */}
      <div className={`arch-card relative overflow-hidden border-2 border-[#D6B56D]/50 px-5 pb-6 pt-10 text-center shadow-2xl ${p.dark ? "" : ""}`} style={{ background: "linear-gradient(165deg,#155c4e 0%,#0d3f36 35%,#082C26 70%,#041a17 100%)" }}>
        <div className="pattern-bg absolute inset-0" />
        <div className="orb-gold absolute -top-10 left-1/2 h-48 w-72 -translate-x-1/2" />
        <div className="relative">
          <div className="mx-auto -mt-2 mb-2 flex h-14 w-14 items-center justify-center rounded-full border border-[#D6B56D]/60 bg-[#041a17]/60">
            <NextIcon className="h-6 w-6 text-[#D6B56D]" />
          </div>
          <p className="text-[11px] tracking-widest text-[#B8C9BE]">{ar ? "الصلاة القادمة" : "NEXT PRAYER"}</p>
          <h2 className="gold-text font-head text-4xl font-black">{ar ? PRAYER_META[p.nextKey].ar : PRAYER_META[p.nextKey].en}</h2>
          <div className="mt-1 font-head text-xl font-bold text-[#F7F2E8]" dir="ltr">{fmtTime(p.nextTime, p.lang)}</div>
          <div className="mx-auto mt-3 w-fit rounded-2xl border border-[#D6B56D]/40 bg-black/40 px-6 py-2">
            <div className="font-head text-3xl font-black tabular-nums text-[#efdb9f]" dir="ltr">{formatCountdown(remain)}</div>
            <div className="text-[10px] text-[#B8C9BE]">{ar ? "ساعة : دقيقة : ثانية" : "hh : mm : ss"}</div>
          </div>
          {p.current && (
            <div className="mx-auto mt-2 w-fit rounded-full bg-white/10 px-3 py-1 text-[11px] text-[#B8C9BE]">
              {ar ? "الآن وقت" : "Now"}: <b className="text-[#efdb9f]">{ar ? PRAYER_META[p.current].ar : PRAYER_META[p.current].en}</b>
            </div>
          )}
          {p.lastSync && <div className="mt-1 text-[10px] text-[#B8C9BE]/60">{ar ? "آخر مزامنة:" : "Last sync:"} {p.lastSync}</div>}
        </div>
      </div>

      {/* times list */}
      <div className={`overflow-hidden rounded-3xl ${p.dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10"} shadow-xl`}>
        <div className="flex items-center justify-between px-4 pt-3">
          <span className={`flex items-center gap-1 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><BellRing className="h-4 w-4 text-[#D6B56D]" /> {ar ? "مواقيت اليوم" : "Today's times"}</span>
          <span className={`text-[10px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/50"}`}>{ar ? "تُحدَّث تلقائياً" : "Auto-updates"}</span>
        </div>
        <div className="space-y-1.5 p-3">
          {PRAYER_ORDER.map((k) => {
            const I = ICONS[k];
            const isNext = k === p.nextKey;
            const isCur = k === p.current;
            return (
              <div key={k} className={`relative flex items-center gap-3 overflow-hidden rounded-2xl px-3 py-2.5 ${isNext ? "gold-btn" : isCur ? (p.dark ? "bg-[#D6B56D]/15 gold-border-soft" : "bg-[#D6B56D]/15 border border-[#D6B56D]/40") : p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
                {isNext && <span className="absolute inset-y-0 start-0 w-1 bg-[#082C26]/60" />}
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${isNext ? "bg-[#082C26] text-[#D6B56D]" : "bg-[#082C26] text-[#D6B56D]"}`}><I className="h-4 w-4" /></span>
                <span className={`flex-1 font-head text-sm font-extrabold ${isNext ? "text-[#082C26]" : p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>
                  {ar ? PRAYER_META[k].ar : PRAYER_META[k].en}
                  {k === "sunrise" && <span className="ms-1 text-[10px] font-normal opacity-60">{ar ? "(شروق الشمس)" : "(sunrise)"}</span>}
                </span>
                {isNext && <span className="rounded-full bg-[#082C26] px-2 py-0.5 text-[10px] font-bold text-[#D6B56D]">{ar ? "القادمة" : "NEXT"}</span>}
                {!isNext && isCur && <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
                <span className={`font-head text-sm font-black tabular-nums ${isNext ? "text-[#082C26]" : "gold-text"}`} dir="ltr">{fmtTime(p.times[k], p.lang)}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* quick actions */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { id: "qibla", icon: Compass, t: ar ? "القبلة" : "Qibla", fn: p.onQibla },
          { id: "quran", icon: BookOpen, t: ar ? "القرآن" : "Quran", fn: p.onQuran },
          { id: "cal", icon: CalendarDays, t: ar ? "التقويم" : "Calendar", fn: p.onCal },
          { id: "set", icon: Settings2, t: ar ? "الإعدادات" : "Settings", fn: p.onSettings },
        ].map((b) => (
          <button key={b.id} onClick={b.fn} className={`flex flex-col items-center gap-1.5 rounded-3xl py-4 shadow ${p.dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} transition active:scale-95`}>
            <span className="gold-btn flex h-11 w-11 items-center justify-center rounded-2xl"><b.icon className="h-5 w-5" /></span>
            <span className={`font-head text-[11px] font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{b.t}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
