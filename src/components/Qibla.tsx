import { useEffect, useRef, useState } from "react";
import { Compass, Navigation, MapPin, AlertTriangle, LocateFixed } from "lucide-react";
import { qiblaBearing, distanceKm, compassPoint } from "../lib/qibla";

export default function Qibla({ lat, lng, lang, dark }: { lat: number; lng: number; lang: string; dark: boolean }) {
  const ar = lang === "ar";
  const [heading, setHeading] = useState<number | null>(null);
  const [supported, setSupported] = useState(true);
  const [manual, setManual] = useState(0);
  const [needsPerm, setNeedsPerm] = useState(false);
  const q = qiblaBearing(lat, lng);
  const dist = distanceKm(lat, lng);
  const shown = heading ?? manual;
  // minimal angular difference to qibla
  const diff = Math.abs(((q - shown + 540) % 360) - 180 - 180);
  const aligned = (() => {
    const d = Math.abs(((q - shown + 540) % 360) - 180);
    return 180 - d < 4;
  })();
  void diff;

  useEffect(() => {
    const onOrient = (e: DeviceOrientationEvent) => {
      const ae = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
      if (typeof ae.webkitCompassHeading === "number") setHeading(ae.webkitCompassHeading);
      else if (typeof e.alpha === "number" && e.alpha !== null) setHeading((360 - e.alpha) % 360);
    };
    if (typeof DeviceOrientationEvent !== "undefined") {
      const req = (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission;
      if (req) setNeedsPerm(true);
      else window.addEventListener("deviceorientation", onOrient);
    } else setSupported(false);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, []);

  const askPerm = async () => {
    try {
      const req = (DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission;
      const r = await req();
      if (r === "granted") {
        setNeedsPerm(false);
        const h = (e: DeviceOrientationEvent) => {
          const ae = e as DeviceOrientationEvent & { webkitCompassHeading?: number };
          if (typeof ae.webkitCompassHeading === "number") setHeading(ae.webkitCompassHeading);
          else if (e.alpha !== null && e.alpha !== undefined) setHeading((360 - e.alpha) % 360);
        };
        window.addEventListener("deviceorientation", h);
      }
    } catch { /* ignore */ }
  };

  const t = useRef<HTMLDivElement>(null);
  void t;

  return (
    <div className="anim-fadeUp space-y-4">
      <div className={`relative overflow-hidden rounded-3xl p-5 ${dark ? "emerald-card gold-border" : "ivory-card border border-[#12483D]/15"} shadow-xl`}>
        <div className="pattern-bg absolute inset-0 opacity-60" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl gold-btn"><Compass className="h-5 w-5" /></span>
              <div>
                <h3 className={`font-head text-lg font-800 font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "اتجاه القبلة" : "Qibla Direction"}</h3>
                <p className={`text-xs ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>{ar ? "وَجْهُ شَطْرَ الْمَسْجِدِ الْحَرَام" : "Face the Sacred Mosque"}</p>
              </div>
            </div>
            <div className={`rounded-2xl px-3 py-1.5 text-center ${dark ? "bg-black/30 gold-border-soft" : "bg-white/70 border border-[#12483D]/10"}`}>
              <div className="gold-text font-head text-xl font-black leading-none">{q.toFixed(1)}°</div>
              <div className={`text-[10px] ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "زاوية القبلة" : "Qibla angle"}</div>
            </div>
          </div>

          {/* compass */}
          <div className="mx-auto mt-5 w-fit">
            <div className={`relative h-64 w-64 rounded-full ${dark ? "bg-[#041a17]/80 gold-border" : "bg-white/80 border border-[#D6B56D]/50"} shadow-2xl`}>
              <div className="absolute inset-3 rounded-full border border-dashed border-[#D6B56D]/40" />
              {/* ticks */}
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="absolute left-1/2 top-1/2 h-full w-full" style={{ transform: `rotate(${i * 15}deg)` }}>
                  <div className={`mx-auto mt-2 h-2 w-[2px] rounded ${i % 6 === 0 ? "bg-[#D6B56D]" : "bg-[#D6B56D]/30"}`} />
                </div>
              ))}
              {/* N */}
              <div className="absolute left-1/2 top-4 -translate-x-1/2 text-center">
                <div className={`font-head text-sm font-black ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "ش" : "N"}</div>
              </div>
              {/* rotating needle group */}
              <div className="absolute inset-0 transition-transform duration-300 ease-out" style={{ transform: `rotate(${-shown}deg)` }}>
                {/* qibla marker at q degrees */}
                <div className="absolute inset-0" style={{ transform: `rotate(${q}deg)` }}>
                  <div className="absolute left-1/2 top-6 -translate-x-1/2">
                    <div className="anim-pulse-gold flex h-11 w-11 items-center justify-center rounded-full gold-btn">
                      <Navigation className="h-5 w-5 -rotate-45" />
                    </div>
                  </div>
                </div>
                {/* north needle */}
                <div className="absolute left-1/2 top-1/2 h-24 w-[3px] -translate-x-1/2 -translate-y-full rounded bg-gradient-to-t from-transparent to-red-400/90" />
                <div className="absolute left-1/2 top-1/2 h-16 w-[3px] -translate-x-1/2 rounded bg-gradient-to-b from-transparent to-slate-300/80" />
              </div>
              {/* center kaaba */}
              <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-2xl bg-[#082C26] gold-border shadow-lg">
                <span className="text-2xl leading-none">🕋</span>
                <span className="gold-text font-kufi text-[10px]">{ar ? "الكعبة" : "Kaaba"}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className={`rounded-2xl p-3 ${dark ? "bg-black/25 gold-border-soft" : "bg-white/70 border border-[#12483D]/10"}`}>
              <div className={`font-head text-base font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{Math.round(dist).toLocaleString(ar ? "ar-EG" : "en-US")} {ar ? "كم" : "km"}</div>
              <div className={`text-[11px] ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "المسافة إلى الكعبة" : "Distance"}</div>
            </div>
            <div className={`rounded-2xl p-3 ${dark ? "bg-black/25 gold-border-soft" : "bg-white/70 border border-[#12483D]/10"}`}>
              <div className={`font-head text-base font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{compassPoint(q, ar)}</div>
              <div className={`text-[11px] ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "الاتجاه العام" : "General dir."}</div>
            </div>
            <div className={`rounded-2xl p-3 ${aligned ? "gold-btn" : dark ? "bg-black/25 gold-border-soft" : "bg-white/70 border border-[#12483D]/10"}`}>
              <div className={`font-head text-base font-extrabold ${aligned ? "text-[#082C26]" : dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{aligned ? (ar ? "تم ✓" : "OK ✓") : `${Math.round(Math.abs(((q - shown + 540) % 360) - 180 * 0) > 180 ? 360 - (((q - shown) % 360 + 360) % 360) : (((q - shown) % 360 + 360) % 360))}°`}</div>
              <div className={`text-[11px] ${aligned ? "text-[#082C26]/70" : dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "المحاذاة" : "Align"}</div>
            </div>
          </div>

          {!supported && (
            <div className="mt-3 flex items-start gap-2 rounded-2xl bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{ar ? "مستشعر البوصلة غير متاح على هذا الجهاز — استخدم المؤشر اليدوي بالأسفل." : "Compass sensor unavailable — use the manual dial below."}</span>
            </div>
          )}
          {needsPerm && (
            <button onClick={askPerm} className="gold-btn mt-3 w-full rounded-2xl py-3 font-head text-sm font-bold">
              {ar ? "تفعيل مستشعر البوصلة" : "Enable compass sensor"}
            </button>
          )}
          <div className={`mt-3 rounded-2xl p-3 ${dark ? "bg-black/25" : "bg-white/60"}`}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className={dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}>{ar ? "تدوير يدوي للمعايرة" : "Manual calibration dial"}</span>
              <span className="gold-text font-head font-bold">{Math.round(shown)}°</span>
            </div>
            <input type="range" min={0} max={359} value={Math.round(shown)} onChange={(e) => { setHeading(null); setManual(Number(e.target.value)); }} className="w-full" />
            <p className={`mt-2 flex items-center gap-1 text-[11px] ${dark ? "text-[#B8C9BE]/80" : "text-[#12483D]/60"}`}>
              <LocateFixed className="h-3.5 w-3.5" />
              {ar ? "نصيحة: عاير البوصلة بتحريك الهاتف على شكل ∞، وابتعد عن المعادن والمغناطيس. الاتجاه محسوب فلكياً من إحداثياتك ولا يعتمد على GPS وحده." : "Tip: calibrate with a ∞ motion, away from metal. Bearing is computed geodesically from your coordinates."}
            </p>
            <p className={`mt-1 flex items-center gap-1 text-[11px] ${dark ? "text-[#B8C9BE]/80" : "text-[#12483D]/60"}`}>
              <MapPin className="h-3.5 w-3.5" /> {lat.toFixed(4)}, {lng.toFixed(4)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
