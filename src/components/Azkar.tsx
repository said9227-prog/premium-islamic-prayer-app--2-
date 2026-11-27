import { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, RotateCcw, Check, Plus, Minus, Vibrate, Sparkles } from "lucide-react";
import { AZKAR, TASBIHAT } from "../data/azkar";

function load(k: string, fb: string): string {
  try { return localStorage.getItem(k) ?? fb; } catch { return fb; }
}

export default function Azkar({ lang, dark }: { lang: string; dark: boolean }) {
  const ar = lang === "ar";
  const [cat, setCat] = useState("morning");
  const [done, setDone] = useState<Record<string, number>>(() => {
    try { return JSON.parse(load("azkar-progress", "{}")); } catch { return {}; }
  });
  const [tasbih, setTasbih] = useState(() => {
    try { return JSON.parse(load("tasbih-state", '{"id":"t1","count":0,"target":100}')); } catch { return { id: "t1", count: 0, target: 100 }; }
  });

  useEffect(() => { try { localStorage.setItem("azkar-progress", JSON.stringify(done)); } catch { /* noop */ } }, [done]);
  useEffect(() => { try { localStorage.setItem("tasbih-state", JSON.stringify(tasbih)); } catch { /* noop */ } }, [tasbih]);

  const active = useMemo(() => AZKAR.find((c) => c.id === cat)!, [cat]);
  const total = active.items.reduce((s, i) => s + i.count, 0);
  const did = active.items.reduce((s, i) => s + Math.min(done[i.id] || 0, i.count), 0);
  const pct = Math.round((did / Math.max(1, total)) * 100);
  const sel = TASBIHAT.find((t) => t.id === tasbih.id)!;

  const buzz = (ms: number | number[]) => { try { (navigator as Navigator & { vibrate?: (p: number | number[]) => boolean }).vibrate?.(ms); } catch { /* noop */ } };

  return (
    <div className="anim-fadeUp space-y-4">
      {/* tasbih */}
      <div className={`relative overflow-hidden rounded-3xl p-5 text-center ${dark ? "emerald-card gold-border" : "ivory-card border border-[#12483D]/15"} shadow-xl`}>
        <div className="pattern-bg absolute inset-0 opacity-50" />
        <div className="relative">
          <div className="flex items-center justify-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D6B56D]" />
            <h3 className={`font-head text-base font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "المسبحة الإلكترونية" : "Digital Tasbih"}</h3>
          </div>
          <div className="mx-auto mt-2 flex max-w-full gap-1 overflow-x-auto nice-scroll pb-1">
            {TASBIHAT.map((t) => (
              <button key={t.id} onClick={() => setTasbih({ ...tasbih, id: t.id })} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold ${t.id === tasbih.id ? "gold-btn" : dark ? "bg-black/30 text-[#B8C9BE] gold-border-soft" : "bg-white text-[#12483D] border border-[#12483D]/15"}`}>
                {ar ? t.ar : t.en}
              </button>
            ))}
          </div>
          <div className="gold-text font-quran mt-1 text-2xl font-bold">{ar ? sel.ar : sel.en}</div>
          <button
            onClick={() => {
              const n = tasbih.count + 1;
              setTasbih({ ...tasbih, count: n });
              if (n % 33 === 0) buzz(40);
              if (n === tasbih.target) { buzz([60, 60, 120]); }
            }}
            className="anim-pulse-gold mx-auto mt-3 flex h-36 w-36 flex-col items-center justify-center rounded-full gold-btn"
          >
            <span className="font-head text-4xl font-black">{tasbih.count}</span>
            <span className="text-[11px] font-bold opacity-70">/ {tasbih.target} — {ar ? "اضغط للتسبيح" : "tap"}</span>
          </button>
          {tasbih.count >= tasbih.target && tasbih.target > 0 && (
            <div className="mx-auto mt-2 w-fit rounded-full bg-emerald-500/20 px-4 py-1 text-xs font-bold text-emerald-200">✓ {ar ? "تقبل الله — تم الهدف" : "Target reached"}</div>
          )}
          <div className="mx-auto mt-3 flex max-w-[280px] items-center justify-center gap-2">
            <button onClick={() => setTasbih({ ...tasbih, count: Math.max(0, tasbih.count - 1) })} className={`rounded-xl p-2 ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-white text-[#12483D]"} gold-border-soft`}><Minus className="h-4 w-4" /></button>
            <button onClick={() => setTasbih({ ...tasbih, count: 0 })} className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold ${dark ? "bg-black/30 text-[#B8C9BE]" : "bg-white text-[#12483D]"} gold-border-soft`}><RotateCcw className="h-3.5 w-3.5" /> {ar ? "تصفير" : "Reset"}</button>
            <button onClick={() => buzz(30)} className={`rounded-xl p-2 ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-white text-[#12483D]"} gold-border-soft`}><Vibrate className="h-4 w-4" /></button>
            <button onClick={() => setTasbih({ ...tasbih, count: tasbih.count + 1 })} className="gold-btn rounded-xl p-2"><Plus className="h-4 w-4" /></button>
          </div>
          <div className="mx-auto mt-2 flex max-w-[280px] items-center gap-2 text-[11px]">
            <span className={dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}>{ar ? "الهدف:" : "Target:"}</span>
            {[33, 100, 500, 1000].map((v) => (
              <button key={v} onClick={() => setTasbih({ ...tasbih, target: v })} className={`rounded-lg px-2 py-1 font-bold ${tasbih.target === v ? "gold-btn" : dark ? "bg-black/30 text-[#B8C9BE]" : "bg-white text-[#12483D]/70"}`}>{v}</button>
            ))}
          </div>
        </div>
      </div>

      {/* categories */}
      <div className="flex gap-2 overflow-x-auto nice-scroll pb-1">
        {AZKAR.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={`whitespace-nowrap rounded-2xl px-4 py-2.5 font-head text-xs font-extrabold ${cat === c.id ? "gold-btn" : dark ? "emerald-card gold-border-soft text-[#B8C9BE]" : "bg-white text-[#12483D] border border-[#12483D]/15"}`}>
            {ar ? c.ar : c.en}
          </button>
        ))}
      </div>

      {/* progress */}
      <div className={`rounded-3xl p-4 ${dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <div className="flex items-center justify-between text-xs">
          <span className={`flex items-center gap-1 font-bold ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}><BookOpenCheck className="h-4 w-4 text-[#D6B56D]" /> {ar ? active.ar : active.en}</span>
          <span className="gold-text font-head font-black">{pct}%</span>
        </div>
        <div className={`mt-2 h-2 overflow-hidden rounded-full ${dark ? "bg-black/40" : "bg-[#12483D]/10"}`}>
          <div className="h-full rounded-full transition-all" style={{ width: pct + "%", background: "linear-gradient(90deg,#a8843c,#D6B56D,#efdb9f)" }} />
        </div>
        <button onClick={() => { const n = { ...done }; active.items.forEach((i) => delete n[i.id]); setDone(n); }} className={`mt-2 text-[11px] underline ${dark ? "text-[#B8C9BE]/70" : "text-[#12483D]/60"}`}>{ar ? "إعادة ضبط تقدم هذه الفئة" : "Reset this category"}</button>
      </div>

      {/* items */}
      <div className="space-y-3 pb-2">
        {active.items.map((z) => {
          const cur = done[z.id] || 0;
          const finished = cur >= z.count;
          return (
            <div key={z.id} className={`rounded-3xl p-4 shadow ${finished ? "gold-btn" : dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"}`}>
              <p className={`font-quran text-[17px] leading-[2.2] ${finished ? "text-[#082C26]" : dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{z.text}</p>
              {z.virtue && <p className={`mt-1 text-[11px] ${finished ? "text-[#082C26]/70" : "text-[#D6B56D]"}`}>✦ {z.virtue}</p>}
              <div className="mt-3 flex items-center justify-between">
                <div className={`flex items-center gap-1 text-xs font-bold ${finished ? "text-[#082C26]" : dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>
                  {Array.from({ length: Math.min(z.count, 10) }).map((_, i) => (
                    <span key={i} className={`h-2 w-2 rounded-full ${i < Math.min(cur, 10) ? (finished ? "bg-[#082C26]" : "bg-[#D6B56D]") : finished ? "bg-[#082C26]/30" : dark ? "bg-white/15" : "bg-[#12483D]/15"}`} />
                  ))}
                  <span className="ms-1">{cur}/{z.count}</span>
                </div>
                <div className="flex gap-1.5">
                  {!finished ? (
                    <button onClick={() => { setDone({ ...done, [z.id]: cur + 1 }); if (cur + 1 === z.count) buzz(50); }} className={`rounded-xl px-4 py-2 font-head text-xs font-black ${dark ? "gold-btn" : "gold-btn"}`}>
                      {ar ? "ذكر" : "Count"} {z.count > 1 ? `(${cur + 1})` : ""}
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 rounded-xl bg-[#082C26] px-3 py-2 text-xs font-bold text-[#D6B56D]"><Check className="h-3.5 w-3.5" /> {ar ? "تم" : "Done"}</span>
                  )}
                  {cur > 0 && <button onClick={() => setDone({ ...done, [z.id]: 0 })} className={`rounded-xl p-2 ${finished ? "bg-[#082C26]/10 text-[#082C26]" : dark ? "bg-black/30 text-[#B8C9BE]" : "bg-[#12483D]/5 text-[#12483D]/60"}`}><RotateCcw className="h-3.5 w-3.5" /></button>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
