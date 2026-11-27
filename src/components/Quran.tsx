import { useEffect, useMemo, useState } from "react";
import { Search, Bookmark, BookmarkCheck, Moon, Sun, Minus, Plus, BookOpen, WifiOff, CloudDownload, ChevronRight } from "lucide-react";
import { SURAHS } from "../data/quranMeta";
import { OFFLINE_SURAHS } from "../data/quranText";

function load(k: string, fb: string): string {
  try { return localStorage.getItem(k) ?? fb; } catch { return fb; }
}
const AR_NUM = "٠١٢٣٤٥٦٧٨٩";

export default function Quran({ lang, dark }: { lang: string; dark: boolean }) {
  const ar = lang === "ar";
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(() => {
    const v = Number(load("quran-last", "0"));
    return v > 0 ? v : null;
  });
  const [verses, setVerses] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [font, setFont] = useState(() => Number(load("quran-font", "20")));
  const [night, setNight] = useState(() => load("quran-night", "0") === "1");
  const [marks, setMarks] = useState<number[]>(() => {
    try { return JSON.parse(load("quran-marks", "[]")); } catch { return []; }
  });

  const list = useMemo(() => {
    const s = q.trim();
    if (!s) return SURAHS;
    return SURAHS.filter((x) => x.ar.includes(s) || x.en.toLowerCase().includes(s.toLowerCase()) || String(x.n) === s);
  }, [q]);

  useEffect(() => { try { localStorage.setItem("quran-marks", JSON.stringify(marks)); } catch { /* noop */ } }, [marks]);
  useEffect(() => { try { localStorage.setItem("quran-font", String(font)); } catch { /* noop */ } }, [font]);
  useEffect(() => { try { localStorage.setItem("quran-night", night ? "1" : "0"); } catch { /* noop */ } }, [night]);

  const openSurah = async (n: number) => {
    setOpen(n);
    try { localStorage.setItem("quran-last", String(n)); } catch { /* noop */ }
    if (OFFLINE_SURAHS[n]) { setVerses(OFFLINE_SURAHS[n]); setFromCache(true); return; }
    const ck = "quran-cache-" + n;
    try {
      const c = localStorage.getItem(ck);
      if (c) { setVerses(JSON.parse(c)); setFromCache(true); return; }
    } catch { /* noop */ }
    setLoading(true); setVerses([]); setFromCache(false);
    try {
      const r = await fetch(`https://api.alquran.cloud/v1/surah/${n}/quran-uthmani`);
      const j = await r.json();
      const ayahs: string[] = (j?.data?.ayahs || []).map((a: { text: string }) => a.text);
      if (ayahs.length) {
        setVerses(ayahs);
        try { localStorage.setItem(ck, JSON.stringify(ayahs)); } catch { /* noop */ }
      }
    } catch { setVerses([]); }
    setLoading(false);
  };

  const toArNum = (n: number) => String(n).split("").map((c) => AR_NUM[Number(c)] ?? c).join("");

  if (open !== null) {
    const meta = SURAHS[open - 1];
    const isOff = !!OFFLINE_SURAHS[open];
    return (
      <div className="anim-fadeUp space-y-3">
        <div className={`flex items-center gap-2 rounded-3xl p-3 ${dark && !night ? "emerald-card gold-border-soft" : night || dark ? "bg-black/40 gold-border-soft" : "bg-white border border-[#12483D]/10"}`}>
          <button onClick={() => setOpen(null)} className="gold-btn flex items-center gap-1 rounded-xl px-3 py-2 font-head text-xs font-black"><ChevronRight className="h-4 w-4 rtl:rotate-180" /> {ar ? "الفهرس" : "Index"}</button>
          <div className="flex-1 text-center">
            <div className={`font-head text-base font-black ${night || dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? `سورة ${meta.ar}` : meta.en}</div>
            <div className="flex items-center justify-center gap-1 text-[10px] text-[#D6B56D]">
              {isOff || fromCache ? <><BookmarkCheck className="h-3 w-3" /> {ar ? "متاح دون إنترنت" : "Offline"} </> : <><CloudDownload className="h-3 w-3" /> {ar ? "يُحفظ بعد أول تحميل" : "Cached after load"}</>}
              <span>• {meta.ayahs} {ar ? "آية" : "verses"} • {meta.type}</span>
            </div>
          </div>
          <button onClick={() => setNight(!night)} className={`rounded-xl p-2 ${night ? "gold-btn" : dark ? "bg-black/30 text-[#D6B56D]" : "bg-[#12483D]/5 text-[#12483D]"} gold-border-soft`}>{night ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
        </div>

        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setFont(Math.max(15, font - 1))} className={`rounded-xl p-2 ${dark ? "bg-black/30 text-[#D6B56D]" : "bg-white text-[#12483D]"} gold-border-soft`}><Minus className="h-4 w-4" /></button>
          <span className={`text-xs font-bold ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>{ar ? "حجم الخط" : "Font"} {font}</span>
          <button onClick={() => setFont(Math.min(32, font + 1))} className="gold-btn rounded-xl p-2"><Plus className="h-4 w-4" /></button>
          <button onClick={() => setMarks(marks.includes(open) ? marks.filter((m) => m !== open) : [...marks, open])} className={`flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold ${marks.includes(open) ? "gold-btn" : dark ? "bg-black/30 text-[#B8C9BE]" : "bg-white text-[#12483D]"} gold-border-soft`}>
            {marks.includes(open) ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />} {ar ? "علامة" : "Mark"}
          </button>
        </div>

        <div className={`rounded-3xl border-2 border-[#D6B56D]/40 p-5 shadow-xl ${night ? "quran-page-dark" : dark ? "bg-[#0d3f36]" : "quran-page"}`}>
          <div className="mb-3 text-center">
            <div className={`inline-block rounded-2xl border border-[#D6B56D]/50 px-6 py-2 font-kufi text-lg ${night || dark ? "text-[#efdb9f] bg-black/30" : "text-[#12483D] bg-white/60"}`}>سورة {meta.ar}</div>
            <div className="divider-gold mx-auto mt-3 max-w-[220px]" />
          </div>
          {loading && (
            <div className="space-y-2 py-6">
              {[1, 2, 3].map((i) => <div key={i} className="shimmer h-6 rounded-xl" />)}
              <p className={`text-center text-xs ${night || dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{ar ? "جارٍ جلب النص الموثوق من AlQuran Cloud..." : "Fetching verified text..."}</p>
            </div>
          )}
          {!loading && verses.length === 0 && (
            <div className="py-8 text-center">
              <WifiOff className={`mx-auto h-8 w-8 ${night || dark ? "text-[#B8C9BE]" : "text-[#12483D]/40"}`} />
              <p className={`mt-2 text-sm ${night || dark ? "text-[#B8C9BE]" : "text-[#12483D]/70"}`}>{ar ? "تعذر تحميل السورة — تحقق من الإنترنت ثم أعد المحاولة." : "Failed to load — check connection."}</p>
              <button onClick={() => openSurah(open)} className="gold-btn mt-3 rounded-xl px-5 py-2 font-head text-xs font-black">{ar ? "إعادة المحاولة" : "Retry"}</button>
              <p className="mx-auto mt-3 max-w-[300px] text-[10px] leading-relaxed opacity-60">{ar ? "المصدر: نص عثماني مدقق عبر api.alquran.cloud (مجمع الملك فهد / تنزيل). لا نعرض نصوصاً مولدة." : "Source: verified Uthmani text via api.alquran.cloud."}</p>
            </div>
          )}
          {!loading && verses.length > 0 && (
            <p className={`font-quran text-justify ${night || dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`} style={{ fontSize: font }}>
              {verses.map((v, i) => (
                <span key={i}>{v} <span className="mx-1 inline-flex h-7 min-w-7 items-center justify-center rounded-full border border-[#D6B56D]/60 px-1 align-middle text-[0.65em] text-[#a8843c]">{ar ? toArNum(i + 1) : i + 1}</span> </span>
              ))}
            </p>
          )}
          <p className={`mt-4 text-center text-[10px] ${night || dark ? "text-[#B8C9BE]/60" : "text-[#12483D]/50"}`}>{ar ? "النص القرآني برواية حفص — المصدر: مصحف المدينة عبر AlQuran Cloud" : "Hafs — Madinah Mushaf via AlQuran Cloud"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="anim-fadeUp space-y-3">
      <div className={`flex items-center gap-2 rounded-3xl p-3 ${dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <Search className="h-4 w-4 shrink-0 text-[#D6B56D]" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? "ابحث باسم السورة أو رقمها..." : "Search surah..."} className={`w-full bg-transparent text-sm outline-none ${dark ? "text-[#F7F2E8] placeholder:text-[#B8C9BE]/50" : "text-[#082C26] placeholder:text-[#12483D]/40"}`} />
      </div>
      {marks.length > 0 && (
        <div className="flex gap-2 overflow-x-auto nice-scroll pb-1">
          {marks.map((m) => (
            <button key={m} onClick={() => openSurah(m)} className="gold-btn flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold"><BookmarkCheck className="h-3 w-3" /> {SURAHS[m - 1].ar}</button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-2 pb-2">
        {list.map((s) => (
          <button key={s.n} onClick={() => openSurah(s.n)} className={`flex items-center gap-3 rounded-2xl p-3 text-start shadow-sm transition active:scale-[.99] ${dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"}`}>
            <span className="flex h-11 w-11 shrink-0 rotate-45 items-center justify-center rounded-xl border border-[#D6B56D]/50 bg-[#082C26]">
              <span className="-rotate-45 font-head text-xs font-black text-[#D6B56D]">{s.n}</span>
            </span>
            <span className="flex-1">
              <span className={`block font-head text-sm font-extrabold ${dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? `سورة ${s.ar}` : `${s.n}. ${s.en}`}</span>
              <span className={`block text-[11px] ${dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{s.ayahs} {ar ? "آية" : "ayahs"} • {s.type} {OFFLINE_SURAHS[s.n] ? `• ${ar ? "دون إنترنت" : "offline"}` : ""}</span>
            </span>
            {OFFLINE_SURAHS[s.n] ? <BookmarkCheck className="h-4 w-4 shrink-0 text-[#D6B56D]" /> : <BookOpen className="h-4 w-4 shrink-0 text-[#D6B56D]/60" />}
          </button>
        ))}
      </div>
    </div>
  );
}
