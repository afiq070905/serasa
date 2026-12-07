import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { SoundEngine } from "./engine";
import MiniPlayer from "./MiniPlayer";

export const SOUNDS = [
  { id: "rain", name: "Hujan", hint: "Rintik yang menenangkan", tone: "rain" },
  { id: "ocean", name: "Ombak", hint: "Debur pantai perlahan", tone: "ocean" },
  { id: "forest", name: "Hutan", hint: "Daun & kicau burung", tone: "forest" },
  { id: "fire", name: "Api Unggun", hint: "Kayu yang berderak hangat", tone: "fire" },
  { id: "wind", name: "Angin", hint: "Hembusan lembut", tone: "wind" },
  { id: "stream", name: "Sungai", hint: "Aliran air jernih", tone: "stream" },
];

export const PRESETS = [
  { id: "sleep", name: "Tidur Nyenyak", desc: "Hujan + angin lembut", mix: { rain: 0.7, wind: 0.25 } },
  { id: "focus", name: "Fokus Belajar", desc: "Sungai + hutan", mix: { stream: 0.5, forest: 0.45 } },
  { id: "calm", name: "Redakan Cemas", desc: "Ombak + api unggun", mix: { ocean: 0.65, fire: 0.3 } },
];

const SoundContext = createContext(null);
export const useSound = () => useContext(SoundContext);

export function SoundProvider({ children }) {
  const engine = useRef(null);
  const [active, setActive] = useState({}); // id -> volume
  const [paused, setPaused] = useState(false);
  const [master, setMasterState] = useState(0.8);
  const [timerEnd, setTimerEnd] = useState(null);
  const [now, setNow] = useState(Date.now());

  const getEngine = () => (engine.current ||= new SoundEngine());

  const stopAll = useCallback(() => {
    Object.keys(active).forEach((id) => getEngine().stop(id));
    setActive({});
    setPaused(false);
    setTimerEnd(null);
  }, [active]);

  const toggle = useCallback((id, volume = 0.6) => {
    const e = getEngine();
    setActive((prev) => {
      const next = { ...prev };
      if (next[id] != null) { e.stop(id); delete next[id]; } else { e.start(id, volume); next[id] = volume; }
      return next;
    });
    if (paused) {
      e.resume(); setPaused(false);
      if (pausedAt.current) { const delta = Date.now() - pausedAt.current; setTimerEnd((t) => (t ? t + delta : t)); }
      pausedAt.current = null; setNow(Date.now());
    }
  }, [paused]);

  const setVolume = useCallback((id, volume) => {
    getEngine().setVolume(id, volume);
    setActive((prev) => (prev[id] != null ? { ...prev, [id]: volume } : prev));
  }, []);

  const applyPreset = useCallback((mix) => {
    const e = getEngine();
    Object.keys(active).forEach((id) => mix[id] == null && e.stop(id));
    Object.entries(mix).forEach(([id, v]) => (active[id] != null ? e.setVolume(id, v) : e.start(id, v)));
    e.resume();
    setPaused(false);
    setActive({ ...mix });
  }, [active]);

  const pausedAt = useRef(null);
  const togglePause = useCallback(() => {
    const e = getEngine();
    if (paused) {
      e.resume();
      // Timer tidur tidak berjalan selama dijeda
      if (pausedAt.current) {
        const delta = Date.now() - pausedAt.current; // dihitung sebelum ref direset (updater dijalankan lazily)
        setTimerEnd((t) => (t ? t + delta : t));
      }
      pausedAt.current = null;
      setNow(Date.now());
    } else {
      e.pause();
      pausedAt.current = Date.now();
    }
    setPaused(!paused);
  }, [paused]);

  const setMaster = useCallback((v) => { getEngine().setMaster(v); setMasterState(v); }, []);

  useEffect(() => {
    if (!timerEnd || paused) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timerEnd, paused]);

  useEffect(() => {
    if (timerEnd && now >= timerEnd) stopAll();
  }, [now, timerEnd, stopAll]);

  const value = useMemo(() => ({
    active, paused, master, isPlaying: Object.keys(active).length > 0 && !paused,
    hasSound: Object.keys(active).length > 0,
    timerLeft: timerEnd ? Math.max(0, Math.round((timerEnd - (paused && pausedAt.current ? pausedAt.current : now)) / 1000)) : null,
    toggle, setVolume, applyPreset, togglePause, stopAll, setMaster,
    setTimer: (minutes) => { setNow(Date.now()); pausedAt.current = paused ? Date.now() : null; setTimerEnd(minutes ? Date.now() + minutes * 60000 : null); },
  }), [active, paused, master, timerEnd, now, toggle, setVolume, applyPreset, togglePause, stopAll, setMaster]);

  return <SoundContext.Provider value={value}>{children}<MiniPlayer /></SoundContext.Provider>;
}
