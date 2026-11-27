import { useMemo, useState } from "react";
import { Search, MapPin, Star, LocateFixed, Globe2, SlidersHorizontal, Check } from "lucide-react";
import { CITIES, type City } from "../data/cities";
import { METHODS } from "../lib/methods";
import type { MethodId, AsrJuristic } from "../lib/types";

export function CityCard(p: {
  lang: string; dark: boolean; city: City; lat: number; lng: number; tz: number;
  favs: string[]; onPick: (c: City) => void; onFav: (id: string) => void;
  onGps: () => void; gpsLoading: boolean;
  customLat: string; customLng: string; setCustomLat: (s: string) => void; setCustomLng: (s: string) => void;
  onCustom: () => void; onTz: (tz: number) => void;
}) {
  const ar = p.lang === "ar";
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim();
    const base = [...CITIES].sort((a, b) => (p.favs.includes(b.id) ? 1 : 0) - (p.favs.includes(a.id) ? 1 : 0));
    if (!s) return base.slice(0, 14);
    return CITIES.filter((c) => c.ar.includes(s) || c.en.toLowerCase().includes(s.toLowerCase()) || c.countryAr.includes(s)).slice(0, 20);
  }, [q, p.favs]);

  return (
    <div className="anim-fadeUp space-y-3">
      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10"} shadow-xl`}>
        <h3 className={`flex items-center gap-2 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><MapPin className="h-4 w-4 text-[#D6B56D]" /> {ar ? "المدينة والموقع" : "City & location"}</h3>
        <button onClick={p.onGps} disabled={p.gpsLoading} className="gold-btn mt-3 flex w-full items-center justify-center gap-2 rounded-2xl py-3 font-head text-sm font-black disabled:opacity-60">
          <LocateFixed className="h-4 w-4" /> {p.gpsLoading ? (ar ? "جارٍ تحديد الموقع..." : "Locating...") : (ar ? "تحديد موقعي GPS" : "Use my GPS location")}
        </button>
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-black/10 p-2.5">
          <Search className="h-4 w-4 shrink-0 text-[#D6B56D]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? "ابحث عن مدينة أو دولة..." : "Search city..."} className={`w-full bg-transparent text-sm outline-none ${p.dark ? "text-[#F7F2E8] placeholder:text-[#B8C9BE]/50" : "text-[#082C26]"}`} />
        </div>
        <div className="mt-2 max-h-64 space-y-1.5 overflow-y-auto nice-scroll">
          {list.map((c) => (
            <div key={c.id} className={`flex items-center gap-2 rounded-2xl p-2.5 ${c.id === p.city.id ? "gold-btn" : p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
              <button onClick={() => p.onPick(c)} className="flex flex-1 items-center gap-2 text-start">
                <MapPin className={`h-4 w-4 shrink-0 ${c.id === p.city.id ? "text-[#082C26]" : "text-[#D6B56D]"}`} />
                <span>
                  <span className={`block font-head text-[13px] font-extrabold ${c.id === p.city.id ? "text-[#082C26]" : p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? c.ar : c.en}</span>
                  <span className={`block text-[10px] ${c.id === p.city.id ? "text-[#082C26]/70" : p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? c.countryAr : c.countryEn}</span>
                </span>
              </button>
              <button onClick={() => p.onFav(c.id)}><Star className={`h-4 w-4 ${p.favs.includes(c.id) ? "fill-[#D6B56D] text-[#D6B56D]" : c.id === p.city.id ? "text-[#082C26]/50" : "text-[#D6B56D]/40"}`} /></button>
            </div>
          ))}
        </div>
      </div>

      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <h4 className={`flex items-center gap-2 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Globe2 className="h-4 w-4 text-[#D6B56D]" /> {ar ? "إحداثيات يدوية ومنطقة زمنية" : "Manual coordinates"}</h4>
        <div className="mt-2 grid grid-cols-2 gap-2" dir="ltr">
          <input value={p.customLat} onChange={(e) => p.setCustomLat(e.target.value)} placeholder="Lat 21.42" inputMode="decimal" className={`rounded-xl border border-[#D6B56D]/30 bg-transparent px-3 py-2.5 text-center text-sm outline-none ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} />
          <input value={p.customLng} onChange={(e) => p.setCustomLng(e.target.value)} placeholder="Lng 39.82" inputMode="decimal" className={`rounded-xl border border-[#D6B56D]/30 bg-transparent px-3 py-2.5 text-center text-sm outline-none ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className={`text-[11px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>UTC</span>
          <input type="number" step={0.5} min={-12} max={14} value={p.tz} onChange={(e) => p.onTz(Number(e.target.value))} className={`w-20 rounded-xl border border-[#D6B56D]/30 bg-transparent px-2 py-2 text-center text-sm outline-none ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} dir="ltr" />
          <button onClick={p.onCustom} className="gold-btn flex-1 rounded-xl py-2.5 font-head text-xs font-black">{ar ? "اعتماد الإحداثيات" : "Apply"}</button>
        </div>
        <p className={`mt-2 text-[11px] tabular-nums ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`} dir="ltr">{p.lat.toFixed(4)}, {p.lng.toFixed(4)} • UTC{p.tz >= 0 ? "+" : ""}{p.tz}</p>
        <p className={`mt-1 text-[11px] ${p.dark ? "text-[#B8C9BE]/70" : "text-[#12483D]/50"}`}>{ar ? "يعمل التطبيق كاملاً عند رفض صلاحية الموقع — اختر مدينة أو أدخل الإحداثيات. لا يُستخدم GPS إلا عند طلبك." : "App fully works without location permission."}</p>
      </div>
    </div>
  );
}

export function MethodCard(p: {
  lang: string; dark: boolean; method: MethodId; onMethod: (m: MethodId) => void;
  asr: AsrJuristic; onAsr: (a: AsrJuristic) => void;
  adjust: Record<string, number>; onAdjust: (k: string, v: number) => void;
  fajrAngle: number; ishaAngle: number; onAngles: (f: number, i: number) => void;
}) {
  const ar = p.lang === "ar";
  return (
    <div className="anim-fadeUp space-y-3">
      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10"} shadow-xl`}>
        <h3 className={`flex items-center gap-2 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><SlidersHorizontal className="h-4 w-4 text-[#D6B56D]" /> {ar ? "طريقة الحساب (11 طريقة فعلية)" : "Calculation (11 real methods)"}</h3>
        <div className="mt-3 space-y-1.5">
          {(Object.keys(METHODS) as MethodId[]).map((id) => (
            <button key={id} onClick={() => p.onMethod(id)} className={`flex w-full items-center gap-2 rounded-2xl p-2.5 text-start ${p.method === id ? "gold-btn" : p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${p.method === id ? "border-[#082C26] bg-[#082C26] text-[#D6B56D]" : "border-[#D6B56D]/50 text-transparent"}`}><Check className="h-3 w-3" /></span>
              <span className="flex-1">
                <span className={`block font-head text-[13px] font-extrabold ${p.method === id ? "text-[#082C26]" : p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? METHODS[id].ar : METHODS[id].en}</span>
                <span className={`block text-[10px] ${p.method === id ? "text-[#082C26]/70" : p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? METHODS[id].noteAr : `Fajr ${METHODS[id].fajrAngle}°`}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <h4 className={`font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "طريقة حساب العصر" : "Asr juristic"}</h4>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["shafi", "hanafi"] as AsrJuristic[]).map((a) => (
            <button key={a} onClick={() => p.onAsr(a)} className={`rounded-2xl py-2.5 font-head text-xs font-black ${p.asr === a ? "gold-btn" : p.dark ? "bg-black/25 text-[#B8C9BE]" : "bg-[#F5F0E5] text-[#12483D]"}`}>
              {a === "shafi" ? (ar ? "شافعي (الأول)" : "Shafi'i") : (ar ? "حنفي (الثاني)" : "Hanafi")}
            </button>
          ))}
        </div>
        <h4 className={`mt-4 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "تعديلات الدقائق لكل صلاة" : "Minute offsets"}</h4>
        <div className="mt-2 space-y-2">
          {[["fajr", ar ? "الفجر" : "Fajr"], ["dhuhr", ar ? "الظهر" : "Dhuhr"], ["asr", ar ? "العصر" : "Asr"], ["maghrib", ar ? "المغرب" : "Maghrib"], ["isha", ar ? "العشاء" : "Isha"]].map(([k, label]) => (
            <div key={k} className="flex items-center gap-2">
              <span className={`w-14 text-xs font-bold ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>{label}</span>
              <input type="range" min={-30} max={30} value={p.adjust[k] || 0} onChange={(e) => p.onAdjust(k, Number(e.target.value))} className="flex-1" dir="ltr" />
              <span className="gold-text w-12 text-center font-head text-sm font-black" dir="ltr">{(p.adjust[k] || 0) > 0 ? "+" : ""}{p.adjust[k] || 0}</span>
            </div>
          ))}
        </div>
        <h4 className={`mt-4 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "زوايا مخصصة (للوضع اليدوي)" : "Custom angles"}</h4>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className={`rounded-2xl p-2 text-center ${p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
            <span className={`block text-[11px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "زاوية الفجر" : "Fajr angle"}</span>
            <input type="number" step={0.1} min={10} max={22} value={p.fajrAngle} onChange={(e) => p.onAngles(Number(e.target.value), p.ishaAngle)} className={`w-full bg-transparent text-center font-head text-lg font-black outline-none ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} dir="ltr" />
          </label>
          <label className={`rounded-2xl p-2 text-center ${p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
            <span className={`block text-[11px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "زاوية العشاء" : "Isha angle"}</span>
            <input type="number" step={0.1} min={10} max={22} value={p.ishaAngle} onChange={(e) => p.onAngles(p.fajrAngle, Number(e.target.value))} className={`w-full bg-transparent text-center font-head text-lg font-black outline-none ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} dir="ltr" />
          </label>
        </div>
        <p className={`mt-2 text-[11px] leading-relaxed ${p.dark ? "text-[#B8C9BE]/70" : "text-[#12483D]/50"}`}>{ar ? "كل طريقة تستخدم معاملاتها الفلكية الصحيحة، وعند تغيير الطريقة تُعاد الحسابات والجدولة فوراً." : "Each method uses its real parameters; changing recalculates instantly."}</p>
      </div>
    </div>
  );
}
