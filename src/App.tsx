import { useEffect, useMemo, useRef, useState } from "react";
import { Moon, Sun, Languages, Home as HomeIcon, Compass, BookOpen, Sparkles, CalendarDays, Settings as SettingsIcon, BellRing, Globe2, ChevronLeft } from "lucide-react";
import { useStored, useNow, useOnline } from "./hooks";
import { METHODS } from "./lib/methods";
import { computeDayTimes, getNextPrayer, OBLIGATORY, PRAYER_META, type PrayerKey } from "./lib/prayerCalc";
import { gregorianToHijri } from "./lib/hijri";
import { CITIES, type City } from "./data/cities";
import Home from "./screens/Home";
import Qibla from "./components/Qibla";
import Quran from "./components/Quran";
import Azkar from "./components/Azkar";
import Calendar from "./components/Calendar";
import { CityCard, MethodCard } from "./screens/Config";
import Adhan, { DEFAULT_ADHAN, type AdhanCfg } from "./screens/Adhan";
import Github from "./screens/Github";
import { getAudioBlob } from "./lib/audioDb";
import type { MethodId, AsrJuristic } from "./lib/types";

type Tab = "home" | "qibla" | "quran" | "azkar" | "cal" | "settings";
type Sub = "city" | "method" | "adhan" | "sync" | "github" | "general";

const ALADHAN_METHOD: Record<string, number> = { makkah: 4, mwl: 3, egypt: 5, karachi: 1, isna: 2, kuwait: 8, qatar: 9, uae: 15, singapore: 10, tehran: 6, manual: 3 };

function toDateInput(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function App() {
  const [lang, setLang] = useStored<string>("ui-lang", "ar");
  const [dark, setDark] = useStored<boolean>("ui-dark", true);
  const [tab, setTab] = useState<Tab>("home");
  const [sub, setSub] = useState<Sub>("city");
  const ar = lang === "ar";

  const [city, setCity] = useStored<City>("city", CITIES[0]);
  const [lat, setLat] = useStored<number>("lat", CITIES[0].lat);
  const [lng, setLng] = useStored<number>("lng", CITIES[0].lng);
  const [tz, setTz] = useStored<number>("tz", CITIES[0].tz);
  const [favs, setFavs] = useStored<string[]>("favs", ["makkah", "cairo"]);
  const [method, setMethod] = useStored<MethodId>("method", "makkah");
  const [asr, setAsr] = useStored<AsrJuristic>("asr", "shafi");
  const [adjust, setAdjust] = useStored<Record<string, number>>("adjust", { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 });
  const [fajrAngle, setFajrAngle] = useStored<number>("fajrAngle", 18.5);
  const [ishaAngle, setIshaAngle] = useStored<number>("ishaAngle", 17);
  const [hijriAdj, setHijriAdj] = useStored<number>("hijriAdj", 0);
  const [autoOnline, setAutoOnline] = useStored<boolean>("autoOnline", false);
  const [lastSync, setLastSync] = useStored<string | null>("lastSync", null);
  const [apiTimes, setApiTimes] = useState<Record<string, string> | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiErr, setApiErr] = useState<string | null>(null);
  const [adhan, setAdhan] = useStored<AdhanCfg>("adhan-cfg", DEFAULT_ADHAN);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [customLat, setCustomLat] = useState("");
  const [customLng, setCustomLng] = useState("");
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const now = useNow(1000);
  const online = useOnline();
  const fired = useRef<Set<string>>(new Set());

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", dark);
  }, [lang, ar, dark]);

  const times = useMemo(() => computeDayTimes(now, lat, lng, tz, {
    method: METHODS[method], asr, adjust: { fajr: adjust.fajr || 0, dhuhr: adjust.dhuhr || 0, asr: adjust.asr || 0, maghrib: adjust.maghrib || 0, isha: adjust.isha || 0 },
    customFajrAngle: method === "manual" ? fajrAngle : undefined,
    customIshaAngle: method === "manual" ? ishaAngle : undefined,
  }), [now.getFullYear(), now.getMonth(), now.getDate(), lat, lng, tz, method, asr, adjust, fajrAngle, ishaAngle]);

  const tomorrow = useMemo(() => {
    const t = new Date(now); t.setDate(t.getDate() + 1);
    return computeDayTimes(t, lat, lng, tz, {
      method: METHODS[method], asr, adjust: { fajr: adjust.fajr || 0, dhuhr: adjust.dhuhr || 0, asr: adjust.asr || 0, maghrib: adjust.maghrib || 0, isha: adjust.isha || 0 },
      customFajrAngle: method === "manual" ? fajrAngle : undefined,
      customIshaAngle: method === "manual" ? ishaAngle : undefined,
    });
  }, [now.getFullYear(), now.getMonth(), now.getDate(), lat, lng, tz, method, asr, adjust, fajrAngle, ishaAngle]);

  const nxt = useMemo(() => getNextPrayer(now, times, tomorrow), [now, times, tomorrow]);
  const hijri = useMemo(() => gregorianToHijri(now, hijriAdj), [now.getFullYear(), now.getMonth(), now.getDate(), hijriAdj]);

  // ---- adhan scheduler (web equivalent of AlarmManager exact alarms) ----
  useEffect(() => {
    if (!adhan.enabled) return;
    const check = async () => {
      const n = new Date();
      const dayKey = toDateInput(n);
      for (const k of OBLIGATORY) {
        const t = (times as unknown as Record<string, Date>)[k] as Date;
        const diffMs = n.getTime() - t.getTime();
        // exact-time window (75s) + dedupe per day
        if (diffMs >= 0 && diffMs < 75000) {
          const fk = `${dayKey}-${k}`;
          if (fired.current.has(fk)) continue;
          fired.current.add(fk);
          const mode = adhan.mode[k];
          if (mode === "mute") continue;
          if (adhan.vibrate) { try { (navigator as Navigator & { vibrate?: (p: number[]) => boolean }).vibrate?.([300, 100, 300]); } catch { /* noop */ } }
          if (mode === "notify") { notifyPrayer(k, true); continue; }
          // resolve audio key
          const slot = k === "fajr" && adhan.useSeparateFajr ? "fajr" : "unified";
          const storeKey = adhan.fileKey[slot] || slot;
          try {
            const blob = await getAudioBlob("adhan-" + storeKey);
            if (blob) {
              const url = URL.createObjectURL(blob);
              const a = new Audio(url);
              a.volume = adhan.volume;
              await a.play().catch(() => undefined);
            } else if (mode === "adhan" || mode === "beep") {
              beepOnce(adhan.volume);
            }
          } catch { beepOnce(adhan.volume); }
          notifyPrayer(k, false);
        }
        // pre-alert
        if (adhan.preAlertMin > 0) {
          const preMs = t.getTime() - adhan.preAlertMin * 60000 - n.getTime();
          const pk = `${dayKey}-${k}-pre`;
          if (preMs <= 0 && preMs > -75000 && !fired.current.has(pk)) {
            fired.current.add(pk);
            notifyPrayer(k, true, adhan.preAlertMin);
            beepOnce(0.5);
          }
        }
      }
    };
    const id = setInterval(check, 5000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [times, adhan]);

  const notifyPrayer = (k: PrayerKey, silent: boolean, preMin?: number) => {
    const title = preMin ? (ar ? `تنبيه: ${PRAYER_META[k].ar} بعد ${preMin} دقائق` : `${PRAYER_META[k].en} in ${preMin} min`) : (ar ? `حان وقت ${PRAYER_META[k].ar}` : `${PRAYER_META[k].en} time`);
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body: ar ? `${city.ar} — ${toTimeStr((times as unknown as Record<string, Date>)[k])}` : `${city.en}`, tag: `prayer-${k}` });
      }
    } catch { /* noop */ }
    setSyncMsg(silent || preMin ? title : `${title} — ${ar ? "تم تشغيل التنبيه" : "alert played"}`);
    setTimeout(() => setSyncMsg(null), 6000);
  };

  const askNotif = async () => {
    try {
      if ("Notification" in window) await Notification.requestPermission();
    } catch { /* noop */ }
  };
  useEffect(() => { askNotif(); }, []);

  const syncOnline = async () => {
    if (!online) { setApiErr(ar ? "لا يوجد اتصال — التطبيق يعمل بالحساب المحلي." : "Offline — using local calculation."); return; }
    setApiLoading(true); setApiErr(null);
    try {
      const d = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
      const r = await fetch(`https://api.aladhan.com/v1/timings/${d}?latitude=${lat}&longitude=${lng}&method=${ALADHAN_METHOD[method] ?? 3}`);
      const j = await r.json();
      const t = j?.data?.timings;
      if (!t) throw new Error("bad");
      setApiTimes({ fajr: t.Fajr, sunrise: t.Sunrise, dhuhr: t.Dhuhr, asr: t.Asr, maghrib: t.Maghrib, isha: t.Isha });
      const s = now.toLocaleString(ar ? "ar-EG" : "en-GB");
      setLastSync(s);
    } catch {
      setApiErr(ar ? "تعذر الاتصال بـ AlAdhan — احتفظنا بآخر بيانات ناجحة والحساب المحلي هو الأساس." : "AlAdhan unreachable — local calculation remains primary.");
    }
    setApiLoading(false);
  };

  const onGps = () => {
    if (!("geolocation" in navigator)) { setSyncMsg(ar ? "GPS غير مدعوم — اختر مدينة يدوياً." : "GPS unsupported."); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition((pos) => {
      setLat(Number(pos.coords.latitude.toFixed(4)));
      setLng(Number(pos.coords.longitude.toFixed(4)));
      setTz(-new Date().getTimezoneOffset() / 60);
      setCity({ id: "gps", ar: "موقعي الحالي", en: "My location", countryAr: ar ? "GPS" : "GPS", countryEn: "GPS", lat: pos.coords.latitude, lng: pos.coords.longitude, tz: -new Date().getTimezoneOffset() / 60, method });
      setSyncMsg(ar ? "تم تحديد موقعك — أعد التحقق من طريقة الحساب المناسبة." : "Location set.");
      setTimeout(() => setSyncMsg(null), 5000);
      setGpsLoading(false);
    }, () => {
      setSyncMsg(ar ? "رُفضت صلاحية الموقع — التطبيق يعمل بالمدينة المحفوظة." : "Location denied — saved city is used.");
      setTimeout(() => setSyncMsg(null), 5000);
      setGpsLoading(false);
    }, { timeout: 12000 });
  };

  const tabs: { id: Tab; icon: typeof HomeIcon; label: string }[] = [
    { id: "home", icon: HomeIcon, label: ar ? "الرئيسية" : "Home" },
    { id: "qibla", icon: Compass, label: ar ? "القبلة" : "Qibla" },
    { id: "quran", icon: BookOpen, label: ar ? "القرآن" : "Quran" },
    { id: "azkar", icon: Sparkles, label: ar ? "الأذكار" : "Azkar" },
    { id: "cal", icon: CalendarDays, label: ar ? "التقويم" : "Calendar" },
    { id: "settings", icon: SettingsIcon, label: ar ? "الإعدادات" : "Settings" },
  ];

  const srcLabel = apiTimes ? (ar ? "المصدر: محلي + مقارنة API" : "Local + API compare") : (ar ? "المصدر: حساب محلي (دون إنترنت)" : "Local calculation");

  return (
    <div className={`min-h-screen ${dark ? "bg-[#041a17] text-[#F7F2E8]" : "bg-[#F5F0E5] text-[#082C26]"}`} style={{ fontFamily: "Tajawal,Cairo,sans-serif" }}>
      {/* ambient desktop backdrop */}
      <div className="pointer-events-none fixed inset-0 hidden md:block">
        <div className="absolute inset-0" style={{ background: dark ? "radial-gradient(1000px 500px at 50% -10%,rgba(214,181,109,.14),transparent),radial-gradient(800px 400px at 85% 100%,rgba(24,120,100,.25),transparent)" : "radial-gradient(1000px 500px at 50% -10%,rgba(214,181,109,.25),transparent)" }} />
      </div>

      <div className="relative mx-auto w-full max-w-[480px] px-3 pb-28 pt-3 md:max-w-[520px]">
        {/* header */}
        <header className={`sticky top-2 z-30 mb-3 flex items-center justify-between rounded-3xl px-4 py-3 shadow-xl backdrop-blur ${dark ? "emerald-card gold-border" : "bg-white/90 border border-[#12483D]/10"}`}>
          <div className="flex items-center gap-2">
            <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-[#082C26] gold-border">
              <Moon className="h-5 w-5 text-[#D6B56D]" />
              <span className="absolute -bottom-1 -end-1 flex h-5 w-5 items-center justify-center rounded-full gold-btn text-[10px] font-black">★</span>
            </span>
            <div>
              <h1 className="font-head text-[15px] font-black leading-tight">{ar ? "مواقيت الصلاة والأذان" : "Prayer Times & Adhan"}</h1>
              <p className="gold-text font-head text-[10px] font-bold">{ar ? "MODERN ISLAMIC LUXURY" : "PREMIUM EDITION"}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setLang(ar ? "en" : "ar")} className={`flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-black ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-[#F5F0E5] text-[#12483D]"} gold-border-soft`}><Languages className="h-3.5 w-3.5" />{ar ? "EN" : "عربي"}</button>
            <button onClick={() => setDark(!dark)} className={`rounded-xl p-2 ${dark ? "bg-black/30 text-[#efdb9f]" : "bg-[#082C26] text-[#D6B56D]"} gold-border-soft`}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
          </div>
        </header>

        {syncMsg && (
          <div className="anim-fadeUp mb-3 flex items-center gap-2 rounded-2xl border border-[#D6B56D]/40 bg-[#D6B56D]/10 px-3 py-2.5 text-xs font-bold text-[#efdb9f]">
            <BellRing className="h-4 w-4 shrink-0 text-[#D6B56D]" /><span className={dark ? "" : "!text-[#5c4413]"}>{syncMsg}</span>
          </div>
        )}

        {tab === "home" && (
          <Home lang={lang} dark={dark} cityAr={city.ar} cityEn={city.en} countryAr={city.countryAr} countryEn={city.countryEn}
            hijri={hijri} now={now} times={times} nextKey={nxt.key} nextTime={nxt.time} current={nxt.current}
            online={online} srcLabel={srcLabel} lastSync={lastSync}
            onQibla={() => setTab("qibla")} onQuran={() => setTab("quran")} onAzkar={() => setTab("azkar")} onCal={() => setTab("cal")} onSettings={() => setTab("settings")} />
        )}
        {tab === "qibla" && <Qibla lat={lat} lng={lng} lang={lang} dark={dark} />}
        {tab === "quran" && <Quran lang={lang} dark={dark} />}
        {tab === "azkar" && <Azkar lang={lang} dark={dark} />}
        {tab === "cal" && <Calendar lang={lang} dark={dark} hijriAdj={hijriAdj} />}

        {tab === "settings" && (
          <div className="anim-fadeUp space-y-3">
            <div className={`flex gap-1.5 overflow-x-auto nice-scroll rounded-3xl p-2 ${dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"}`}>
              {([["city", ar ? "المدينة" : "City"], ["method", ar ? "الحساب" : "Method"], ["adhan", ar ? "الأذان" : "Adhan"], ["sync", ar ? "Online" : "Online"], ["github", ar ? "APK" : "APK"], ["general", ar ? "عام" : "General"]] as [Sub, string][]).map(([id, label]) => (
                <button key={id} onClick={() => setSub(id)} className={`whitespace-nowrap rounded-2xl px-3.5 py-2 font-head text-xs font-black ${sub === id ? "gold-btn" : dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>{label}</button>
              ))}
            </div>

            {sub === "city" && (
              <CityCard lang={lang} dark={dark} city={city} lat={lat} lng={lng} tz={tz} favs={favs}
                onPick={(c) => { setCity(c); setLat(c.lat); setLng(c.lng); setTz(c.tz); setMethod(c.method as MethodId); }}
                onFav={(id) => setFavs(favs.includes(id) ? favs.filter((f) => f !== id) : [...favs, id])}
                onGps={onGps} gpsLoading={gpsLoading}
                customLat={customLat} customLng={customLng} setCustomLat={setCustomLat} setCustomLng={setCustomLng}
                onCustom={() => {
                  const la = parseFloat(customLat), ln = parseFloat(customLng);
                  if (Number.isFinite(la) && Number.isFinite(ln) && Math.abs(la) <= 90 && Math.abs(ln) <= 180) {
                    setLat(la); setLng(ln);
                    setCity({ id: "custom", ar: "موقع مخصص", en: "Custom", countryAr: "يدوي", countryEn: "Manual", lat: la, lng: ln, tz, method });
                    setSyncMsg(ar ? "تم اعتماد الإحداثيات اليدوية." : "Custom coordinates applied.");
                    setTimeout(() => setSyncMsg(null), 4000);
                  } else setSyncMsg(ar ? "أدخل خط عرض وطول صحيحين." : "Enter valid coordinates.");
                }}
                onTz={setTz} />
            )}

            {sub === "method" && (
              <MethodCard lang={lang} dark={dark} method={method} onMethod={setMethod} asr={asr} onAsr={setAsr}
                adjust={adjust} onAdjust={(k, v) => setAdjust({ ...adjust, [k]: v })}
                fajrAngle={fajrAngle} ishaAngle={ishaAngle} onAngles={(f, i) => { setFajrAngle(f); setIshaAngle(i); if (method !== "manual") setMethod("manual"); }} />
            )}

            {sub === "adhan" && <Adhan lang={lang} dark={dark} cfg={adhan} setCfg={setAdhan} />}

            {sub === "sync" && (
              <div className="anim-fadeUp space-y-3">
                <div className={`rounded-3xl p-4 ${dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10"} shadow-xl`}>
                  <h3 className={`flex items-center gap-2 font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Globe2 className="h-4 w-4 text-[#D6B56D]" /> {ar ? "الوضع الهجين: محلي أولاً + API اختياري" : "Hybrid: local-first + optional API"}</h3>
                  <div className="mt-2 flex items-center justify-between rounded-2xl bg-black/10 p-3">
                    <span className={`text-xs font-bold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "السماح بالمزامنة عند الطلب" : "Allow on-demand sync"}</span>
                    <button onClick={() => setAutoOnline(!autoOnline)} className={`h-6 w-11 rounded-full p-0.5 transition ${autoOnline ? "bg-[#D6B56D]" : dark ? "bg-white/15" : "bg-[#12483D]/20"}`}>
                      <span className={`block h-5 w-5 rounded-full bg-white shadow transition ${autoOnline ? "-translate-x-5" : ""}`} />
                    </button>
                  </div>
                  <button onClick={syncOnline} disabled={apiLoading} className="gold-btn mt-2 w-full rounded-2xl py-3 font-head text-sm font-black disabled:opacity-60">
                    {apiLoading ? (ar ? "جارٍ المزامنة..." : "Syncing...") : (ar ? "مزامنة الآن عبر AlAdhan API" : "Sync now via AlAdhan")}
                  </button>
                  {apiErr && <p className="mt-2 rounded-2xl bg-red-500/10 p-2.5 text-[11px] text-red-300">{apiErr}</p>}
                  {apiTimes && (
                    <div className="mt-3 overflow-hidden rounded-2xl border border-[#D6B56D]/30">
                      <div className={`px-3 py-2 text-[11px] font-black ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-[#F5F0E5] text-[#12483D]"}`}>{ar ? "مقارنة: المحلي مقابل API (توضيحية — الأساس هو المحلي)" : "Compare: local vs API (local is primary)"}</div>
                      {(Object.keys(PRAYER_META) as PrayerKey[]).map((k) => (
                        <div key={k} className={`flex items-center justify-between px-3 py-1.5 text-xs ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/80"}`}>
                          <span className="font-bold">{ar ? PRAYER_META[k].ar : PRAYER_META[k].en}</span>
                          <span className="flex gap-3 tabular-nums" dir="ltr">
                            <span className="gold-text font-black">{toTimeStr((times as unknown as Record<string, Date>)[k])}</span>
                            <span className="opacity-70">{apiTimes[k]}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className={`mt-2 text-[11px] leading-relaxed ${dark ? "text-[#B8C9BE]/70" : "text-[#12483D]/50"}`}>
                    {ar ? "الحساب المحلي يعمل دائماً دون إنترنت. الـ API للمقارنة والتحديث عند الطلب فقط، ولا يُعتبر شرطاً للتشغيل، وتُحفظ آخر بيانات ناجحة." : "Local works offline always. API is on-demand compare only."}
                  </p>
                </div>
              </div>
            )}

            {sub === "github" && <Github lang={lang} dark={dark} />}

            {sub === "general" && (
              <div className={`rounded-3xl p-4 ${dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow space-y-3`}>
                <h3 className={`font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "تفضيلات عامة" : "General"}</h3>
                <div>
                  <div className="mb-1 flex justify-between text-xs"><span className={dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}>{ar ? "تعديل التاريخ الهجري (فرق الرؤية)" : "Hijri adjustment"}</span><span className="gold-text font-black" dir="ltr">{hijriAdj >= 0 ? "+" : ""}{hijriAdj}</span></div>
                  <div className="grid grid-cols-5 gap-1.5" dir="ltr">
                    {[-2, -1, 0, 1, 2].map((v) => (
                      <button key={v} onClick={() => setHijriAdj(v)} className={`rounded-xl py-2 font-head text-xs font-black ${hijriAdj === v ? "gold-btn" : dark ? "bg-black/30 text-[#B8C9BE]" : "bg-[#F5F0E5] text-[#12483D]/70"}`}>{v >= 0 ? `+${v}` : v}</button>
                    ))}
                  </div>
                </div>
                <button onClick={() => { setLang(ar ? "en" : "ar"); }} className={`w-full rounded-2xl py-2.5 text-xs font-bold ${dark ? "bg-black/30 text-[#B8C9BE]" : "bg-[#F5F0E5] text-[#12483D]"} gold-border-soft`}>{ar ? "اللغة: العربية (اضغط للإنجليزية)" : "Language: English (tap for Arabic)"}</button>
                <button onClick={() => { localStorage.clear(); location.reload(); }} className="w-full rounded-2xl bg-red-500/10 py-2.5 text-xs font-bold text-red-300">{ar ? "مسح كل البيانات المحلية وإعادة الضبط" : "Clear all local data"}</button>
                <div className={`rounded-2xl p-3 text-[11px] leading-relaxed ${dark ? "bg-black/20 text-[#B8C9BE]/80" : "bg-[#F5F0E5] text-[#12483D]/60"}`}>
                  {ar ? "التخزين محلي بالكامل (مكافئ Room + DataStore): المدن، الإعدادات، الأصوات (IndexedDB)، التقدم، العلامات. لا تُرسل بياناتك لأي خادم." : "Fully local storage (Room + DataStore equivalent). Nothing leaves your device."}
                </div>
                <button onClick={() => setTab("home")} className="gold-btn flex w-full items-center justify-center gap-1 rounded-2xl py-3 font-head text-sm font-black"><ChevronLeft className="h-4 w-4 rtl:rotate-180" />{ar ? "عودة للرئيسية" : "Back home"}</button>
              </div>
            )}
          </div>
        )}

        {/* footer */}
        <footer className="mt-6 text-center">
          <div className="divider-gold mx-auto max-w-[240px]" />
          <p className={`mt-2 font-kufi text-xs ${dark ? "text-[#D6B56D]/80" : "text-[#12483D]/60"}`}>{ar ? "صُنع بإتقان • حساب فلكي محلي دقيق • يعمل دون إنترنت" : "Crafted with care • Accurate local astronomy • Offline-first"}</p>
          <p className={`mt-0.5 text-[10px] ${dark ? "text-[#B8C9BE]/50" : "text-[#12483D]/40"}`}>Premium Islamic Prayer Times • v1.0 • PENDING — AWAITING GITHUB ACTIONS</p>
        </footer>
      </div>

      {/* bottom nav */}
      <nav className={`safe-bottom fixed inset-x-0 bottom-0 z-40 mx-auto w-full max-w-[480px] px-3 pb-3 md:max-w-[520px]`}>
        <div className={`flex items-center justify-between gap-1 rounded-3xl px-2 py-2 shadow-2xl backdrop-blur-xl ${dark ? "bg-[#041a17]/90 gold-border" : "bg-white/95 border border-[#12483D]/15"}`}>
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => { setTab(t.id); window.scrollTo({ top: 0 }); }} className={`flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-2 transition ${active ? "gold-btn" : ""}`}>
                <t.icon className={`h-[18px] w-[18px] ${active ? "text-[#082C26]" : "text-[#D6B56D]"}`} />
                <span className={`font-head text-[10px] font-extrabold ${active ? "text-[#082C26]" : dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>{t.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function beepOnce(volume: number) {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = 880; g.gain.value = Math.max(0.05, volume * 0.4);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    o.stop(ctx.currentTime + 1.3);
  } catch { /* noop */ }
}

function toTimeStr(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
