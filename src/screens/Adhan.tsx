import { useEffect, useRef, useState } from "react";
import { Music4, Play, Square, Trash2, Volume2, Bell, BellOff, Vibrate, Upload, FileAudio, Check } from "lucide-react";
import { saveAudioBlob, getAudioBlob, deleteAudioBlob } from "../lib/audioDb";
import type { PrayerKey } from "../lib/prayerCalc";
import { OBLIGATORY, PRAYER_META } from "../lib/prayerCalc";

export interface AdhanCfg {
  mode: Record<PrayerKey, "adhan" | "beep" | "notify" | "mute">;
  useSeparateFajr: boolean;
  unifiedKey: string;
  fileKey: Record<string, string>;
  fileName: Record<string, string>;
  volume: number;
  vibrate: boolean;
  preAlertMin: number;
  enabled: boolean;
}

export const DEFAULT_ADHAN: AdhanCfg = {
  mode: { fajr: "adhan", sunrise: "mute", dhuhr: "adhan", asr: "adhan", maghrib: "adhan", isha: "adhan" },
  useSeparateFajr: false,
  unifiedKey: "default",
  fileKey: {},
  fileName: {},
  volume: 0.9,
  vibrate: true,
  preAlertMin: 0,
  enabled: true,
};

async function blobUrl(key: string): Promise<string | null> {
  try {
    const b = await getAudioBlob("adhan-" + key);
    return b ? URL.createObjectURL(b) : null;
  } catch { return null; }
}

function beep(volume: number): void {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.frequency.value = 880; g.gain.value = volume * 0.4;
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    o.stop(ctx.currentTime + 1.3);
  } catch { /* noop */ }
}

export function useAdhanPlayer(cfg: AdhanCfg) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  const stop = () => {
    try { audioRef.current?.pause(); } catch { /* noop */ }
    audioRef.current = null;
    setPlaying(null);
  };

  const playKey = async (key: string) => {
    stop();
    if (key === "default") { beep(cfg.volume); setPlaying("default"); setTimeout(() => setPlaying(null), 1400); return; }
    const url = await blobUrl(key);
    if (!url) { beep(cfg.volume); setPlaying(key); setTimeout(() => setPlaying(null), 1400); return; }
    const a = new Audio(url);
    a.volume = cfg.volume;
    audioRef.current = a;
    setPlaying(key);
    a.onended = () => setPlaying(null);
    try { await a.play(); } catch { setPlaying(null); }
  };

  useEffect(() => () => { try { audioRef.current?.pause(); } catch { /* noop */ } }, []);
  return { playing, playKey, stop };
}

export default function Adhan(p: { lang: string; dark: boolean; cfg: AdhanCfg; setCfg: (c: AdhanCfg) => void }) {
  const ar = p.lang === "ar";
  const { cfg } = p;
  const { playing, playKey, stop } = useAdhanPlayer(cfg);
  const [keysAvail, setKeysAvail] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const [targetSlot, setTargetSlot] = useState("unified");

  const refreshAvail = async () => {
    const keys = ["unified", "fajr", ...OBLIGATORY];
    const ok: string[] = [];
    for (const k of new Set(keys)) {
      try {
        const b = await getAudioBlob("adhan-" + (cfg.fileKey[k] || k));
        if (b) ok.push(k);
      } catch { /* noop */ }
    }
    setKeysAvail(ok);
  };
  useEffect(() => { refreshAvail(); }, [cfg.fileKey]);

  const pickFile = (slot: string) => { setTargetSlot(slot); fileRef.current?.click(); };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const storeKey = "slot-" + Date.now();
    await saveAudioBlob("adhan-" + storeKey, f);
    p.setCfg({ ...cfg, fileKey: { ...cfg.fileKey, [targetSlot]: storeKey }, fileName: { ...cfg.fileName, [targetSlot]: f.name } });
  };

  const slotKey = (slot: string) => cfg.fileKey[slot] || slot;
  const slotName = (slot: string) => cfg.fileName[slot] || (ar ? "صوت التنبيه الافتراضي" : "Default beep");

  const setMode = (k: PrayerKey, m: AdhanCfg["mode"][PrayerKey]) => p.setCfg({ ...cfg, mode: { ...cfg.mode, [k]: m } });

  return (
    <div className="anim-fadeUp space-y-3">
      <input ref={fileRef} type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />

      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border" : "bg-white border border-[#12483D]/10"} shadow-xl`}>
        <h3 className={`flex items-center gap-2 font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>
          <Music4 className="h-4 w-4 text-[#D6B56D]" /> {ar ? "صوت الأذان من هاتفك" : "Adhan audio from your device"}
        </h3>
        <p className={`mt-1 text-[11px] leading-relaxed ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>
          {ar ? "اختر ملفاً صوتياً (MP3 / M4A / WAV) من التنزيلات أو الموسيقى أو ملفات الهاتف. يُحفظ الملف محلياً في قاعدة بيانات التطبيق ويبقى متاحاً بعد إغلاق التطبيق وإعادة التشغيل." : "Pick an audio file (MP3/M4A/WAV). Stored locally in app database, persists across restarts."}
        </p>

        {/* unified slot */}
        <div className={`mt-3 rounded-2xl p-3 ${p.dark ? "bg-black/25 gold-border-soft" : "bg-[#F5F0E5] border border-[#12483D]/10"}`}>
          <div className="flex items-center gap-2">
            <FileAudio className="h-5 w-5 shrink-0 text-[#D6B56D]" />
            <div className="min-w-0 flex-1">
              <div className={`truncate font-head text-[13px] font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{cfg.useSeparateFajr ? (ar ? "صوت بقية الصلوات" : "Voice for other prayers") : (ar ? "صوت موحد لكل الصلوات" : "Unified voice")}</div>
              <div className={`truncate text-[11px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{slotName("unified")}</div>
            </div>
            {playing === slotKey("unified") || playing === "default" ? (
              <button onClick={stop} className="rounded-xl bg-red-500/90 p-2 text-white"><Square className="h-4 w-4" /></button>
            ) : (
              <button onClick={() => playKey(slotKey("unified"))} className="gold-btn rounded-xl p-2"><Play className="h-4 w-4" /></button>
            )}
          </div>
          <div className="mt-2 flex gap-1.5">
            <button onClick={() => pickFile("unified")} className="gold-btn flex flex-1 items-center justify-center gap-1 rounded-xl py-2 text-xs font-black"><Upload className="h-3.5 w-3.5" /> {ar ? "اختيار ملف" : "Choose file"}</button>
            {cfg.fileKey.unified && <button onClick={async () => { await deleteAudioBlob("adhan-" + cfg.fileKey.unified); const f = { ...cfg.fileKey }; delete f.unified; const n = { ...cfg.fileName }; delete n.unified; p.setCfg({ ...cfg, fileKey: f, fileName: n }); }} className={`rounded-xl p-2 ${p.dark ? "bg-black/30 text-red-300" : "bg-white text-red-500"} gold-border-soft`}><Trash2 className="h-4 w-4" /></button>}
          </div>
        </div>

        <label className={`mt-2 flex cursor-pointer items-center justify-between rounded-2xl p-3 ${p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
          <span className={`text-xs font-bold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "صوت مستقل لصلاة الفجر" : "Separate Fajr voice"}</span>
          <button onClick={() => p.setCfg({ ...cfg, useSeparateFajr: !cfg.useSeparateFajr })} className={`h-6 w-11 rounded-full p-0.5 transition ${cfg.useSeparateFajr ? "bg-[#D6B56D]" : p.dark ? "bg-white/15" : "bg-[#12483D]/20"}`}>
            <span className={`block h-5 w-5 rounded-full bg-white shadow transition ${cfg.useSeparateFajr ? "-translate-x-5" : ""}`} />
          </button>
        </label>

        {cfg.useSeparateFajr && (
          <div className={`mt-2 rounded-2xl p-3 ${p.dark ? "bg-black/25 gold-border-soft" : "bg-[#F5F0E5] border border-[#12483D]/10"}`}>
            <div className="flex items-center gap-2">
              <FileAudio className="h-5 w-5 shrink-0 text-[#D6B56D]" />
              <div className="min-w-0 flex-1">
                <div className={`font-head text-[13px] font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "صوت الفجر" : "Fajr voice"}</div>
                <div className={`truncate text-[11px] ${p.dark ? "text-[#B8C9BE]" : "text-[#12483D]/60"}`}>{slotName("fajr")}</div>
              </div>
              {playing === slotKey("fajr") ? <button onClick={stop} className="rounded-xl bg-red-500/90 p-2 text-white"><Square className="h-4 w-4" /></button>
                : <button onClick={() => playKey(slotKey("fajr"))} className="gold-btn rounded-xl p-2"><Play className="h-4 w-4" /></button>}
            </div>
            <button onClick={() => pickFile("fajr")} className="gold-btn mt-2 flex w-full items-center justify-center gap-1 rounded-xl py-2 text-xs font-black"><Upload className="h-3.5 w-3.5" /> {ar ? "اختيار ملف الفجر" : "Choose Fajr file"}</button>
          </div>
        )}

        {keysAvail.length > 0 && <p className={`mt-2 text-[11px] ${p.dark ? "text-emerald-300" : "text-emerald-700"}`}>✓ {ar ? "ملفات محفوظة محلياً وتعمل دون إنترنت" : "Files stored locally, work offline"}</p>}
      </div>

      {/* per prayer modes */}
      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <h4 className={`font-head text-sm font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "تخصيص التنبيه لكل صلاة" : "Per-prayer alert"}</h4>
        <div className="mt-2 space-y-2">
          {OBLIGATORY.map((k) => (
            <div key={k} className={`rounded-2xl p-2.5 ${p.dark ? "bg-black/20" : "bg-[#F5F0E5]"}`}>
              <div className={`mb-1.5 font-head text-[13px] font-extrabold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? PRAYER_META[k].ar : PRAYER_META[k].en}</div>
              <div className="grid grid-cols-4 gap-1">
                {([["adhan", ar ? "أذان" : "Adhan", Bell], ["beep", ar ? "تنبيه" : "Beep", Volume2], ["notify", ar ? "إشعار" : "Silent", BellOff], ["mute", ar ? "كتم" : "Mute", Trash2]] as const).map(([m, label, Icon]) => (
                  <button key={m} onClick={() => setMode(k, m)} className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-black ${cfg.mode[k] === m ? "gold-btn" : p.dark ? "bg-black/30 text-[#B8C9BE]" : "bg-white text-[#12483D]/70"}`}>
                    <Icon className="h-3 w-3" />{label}{cfg.mode[k] === m ? <Check className="h-3 w-3" /> : null}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* volume / pre / vibrate */}
      <div className={`rounded-3xl p-4 ${p.dark ? "emerald-card gold-border-soft" : "bg-white border border-[#12483D]/10"} shadow`}>
        <div className="flex items-center justify-between">
          <span className={`flex items-center gap-1 text-xs font-bold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Volume2 className="h-4 w-4 text-[#D6B56D]" /> {ar ? "مستوى الصوت" : "Volume"}</span>
          <span className="gold-text font-head font-black">{Math.round(cfg.volume * 100)}%</span>
        </div>
        <input type="range" min={10} max={100} value={Math.round(cfg.volume * 100)} onChange={(e) => p.setCfg({ ...cfg, volume: Number(e.target.value) / 100 })} className="mt-1 w-full" dir="ltr" />
        <div className="mt-3">
          <span className={`text-xs font-bold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}>{ar ? "تنبيه قبل الصلاة" : "Pre-alert"}</span>
          <div className="mt-1.5 grid grid-cols-4 gap-1.5">
            {[[0, ar ? "الوقت فقط" : "On time"], [5, ar ? "قبل 5 د" : "-5m"], [10, ar ? "قبل 10 د" : "-10m"], [15, ar ? "قبل 15 د" : "-15m"]].map(([v, label]) => (
              <button key={v} onClick={() => p.setCfg({ ...cfg, preAlertMin: v as number })} className={`rounded-xl py-2 text-[11px] font-black ${cfg.preAlertMin === v ? "gold-btn" : p.dark ? "bg-black/30 text-[#B8C9BE]" : "bg-[#F5F0E5] text-[#12483D]/70"}`}>{label as string}</button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className={`flex items-center gap-1 text-xs font-bold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Vibrate className="h-4 w-4 text-[#D6B56D]" /> {ar ? "اهتزاز عند الأذان" : "Vibrate"}</span>
          <button onClick={() => p.setCfg({ ...cfg, vibrate: !cfg.vibrate })} className={`h-6 w-11 rounded-full p-0.5 transition ${cfg.vibrate ? "bg-[#D6B56D]" : p.dark ? "bg-white/15" : "bg-[#12483D]/20"}`}>
            <span className={`block h-5 w-5 rounded-full bg-white shadow transition ${cfg.vibrate ? "-translate-x-5" : ""}`} />
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className={`flex items-center gap-1 text-xs font-bold ${p.dark ? "text-[#F7F2E8]" : "text-[#082C26]"}`}><Bell className="h-4 w-4 text-[#D6B56D]" /> {ar ? "تفعيل التنبيهات" : "Enable alerts"}</span>
          <button onClick={() => p.setCfg({ ...cfg, enabled: !cfg.enabled })} className={`h-6 w-11 rounded-full p-0.5 transition ${cfg.enabled ? "bg-[#D6B56D]" : p.dark ? "bg-white/15" : "bg-[#12483D]/20"}`}>
            <span className={`block h-5 w-5 rounded-full bg-white shadow transition ${cfg.enabled ? "-translate-x-5" : ""}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
