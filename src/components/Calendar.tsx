import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MoonStar, Info } from "lucide-react";
import { gregorianToHijri, hijriMonthLength, hijriToGregorian, islamicEvent, HIJRI_AR, HIJRI_EN } from "../lib/hijri";

const WEEK_AR = ["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"];
const WEEK_EN = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"];

export default function Calendar({ lang, dark, hijriAdj }: { lang: string; dark: boolean; hijriAdj: number }) {
  const ar = lang === "ar";
  const todayH = gregorianToHijri(new Date(), hijriAdj);
  const [vy, setVy] = useState(todayH.y);
  const [vm, setVm] = useState(todayH.m);

  const cells = useMemo(() => {
    const len = hijriMonthLength(vy, vm);
    const firstG = hijriToGregorian(vy, vm, 1);
    // week starts Saturday (Islamic convention)
    const lead = (firstG.getDay() + 1) % 7;
    const out: { hd: number | null; g: Date | null }[] = [];
    for (let i = 0; i < lead; i++) out.push({ hd: null, g: null });
    for (let d = 1; d <= len; d++) out.push({ hd: d, g: hijriToGregorian(vy, vm, d) });
    return out;
  }, [vy, vm]);

  const step = (dir: number) => {
    let m = vm + dir, y = vy;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    setVm(m); setVy(y);
  };

  const events = useMemo(() => {
    const list: { d: number; t: string }[] = [];
    for (let d = 1; d <= hijriMonthLength(vy, vm); d++) {
      const e = islamicEvent(vm, d);
      if (e) list.push({ d, t: e });
    }
    return list;
  }, [vy, vm]);

  return (
    <div className="anim-fadeUp space-y-4">
      <div className={`overflow-hidden rounded-3xl p-5 ${dark ? "emerald-card gold-border" : "ivory-card border border-[#12483D]/15"} shadow-xl`}>
        <div className="flex items-center justify-between">
          <button onClick={() => step(1)} className={`rounded-xl p-2 ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-white text-[#12483D]"} gold-border-soft`}><ChevronRight className="h-4 w-4 rtl:rotate-180" /></button>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <MoonStar className="h-4 w-4 text-[#D6B56D]" />
              <h3 className={`font-head text-lg font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>
                {ar ? HIJRI_AR[vm - 1] : HIJRI_EN[vm - 1]} {vy}
              </h3>
            </div>
            <p className={`text-[11px] ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "التقويم الهجري — حسابي (أم القرى/مدني)" : "Hijri calendar — calculated (civil)"}</p>
          </div>
          <button onClick={() => step(-1)} className={`rounded-xl p-2 ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-white text-[#12483D]"} gold-border-soft`}><ChevronLeft className="h-4 w-4 rtl:rotate-180" /></button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {(ar ? WEEK_AR : WEEK_EN).map((w) => (
            <div key={w} className="pb-1 text-[10px] font-bold text-[#D6B56D]">{w}</div>
          ))}
          {cells.map((c, i) => {
            const isToday = c.hd !== null && vy === todayH.y && vm === todayH.m && c.hd === todayH.d;
            const ev = c.hd !== null ? islamicEvent(vm, c.hd) : null;
            return (
              <div key={i} className={`min-h-[52px] rounded-xl p-1 ${c.hd === null ? "" : isToday ? "gold-btn" : ev ? dark ? "bg-[#D6B56D]/15 gold-border-soft" : "bg-[#D6B56D]/20 border border-[#D6B56D]/40" : dark ? "bg-black/20" : "bg-white/60"}`}>
                {c.hd !== null && (
                  <>
                    <div className={`font-head text-sm font-extrabold ${isToday ? "text-[#082C26]" : dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{c.hd}</div>
                    <div className={`text-[9px] ${isToday ? "text-[#082C26]/70" : dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{c.g?.getDate()}/{c.g ? c.g.getMonth() + 1 : ""}</div>
                    {ev && <div className={`mt-0.5 h-1 w-1 mx-auto rounded-full ${isToday ? "bg-[#082C26]" : "bg-[#D6B56D]"}`} />}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <button onClick={() => { setVy(todayH.y); setVm(todayH.m); }} className={`mt-3 w-full rounded-2xl py-2.5 font-head text-xs font-bold ${dark ? "bg-black/30 text-[#D6B56D] gold-border-soft" : "bg-white text-[#12483D] border border-[#12483D]/15"}`}>
          {ar ? "العودة إلى الشهر الحالي" : "Back to current month"}
        </button>
      </div>

      <div className={`rounded-3xl p-5 ${dark ? "emerald-card gold-border" : "ivory-card border border-[#12483D]/15"} shadow-xl`}>
        <h4 className={`font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "مناسبات هذا الشهر" : "This month events"}</h4>
        <div className="divider-gold my-3" />
        {events.length === 0 && <p className={`text-xs ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "لا توجد مناسبات مسجلة في هذا الشهر." : "No recorded events this month."}</p>}
        <div className="space-y-2">
          {events.map((e) => (
            <div key={e.d} className={`flex items-center gap-3 rounded-2xl p-3 ${dark ? "bg-black/25 gold-border-soft" : "bg-white/70 border border-[#12483D]/10"}`}>
              <span className="gold-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-head text-sm font-black">{e.d}</span>
              <span className={`font-head text-sm font-bold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{e.t}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-sky-500/10 p-3 text-[11px] leading-relaxed text-sky-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <span className={dark ? "" : "!text-sky-900"}>{ar ? "تنبيه: التاريخ الهجري هنا حسابي (تقويم أم القرى المدني) وقد يختلف يوماً عن التاريخ الرسمي المعتمد على رؤية الهلال في بلدك. يمكنك ضبط الفرق من الإعدادات (±1 أو ±2)." : "Note: calculated civil Hijri date may differ by a day from official moon-sighting. Adjust it in Settings (±1/±2)."}</span>
        </div>
      </div>
    </div>
  );
}
