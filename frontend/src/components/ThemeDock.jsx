import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

const KEY = "serasa:theme";
export const isDark = () => document.documentElement.classList.contains("dark");

function setTheme(dark) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b1413" : "#103f3e");
  try { localStorage.setItem(KEY, dark ? "dark" : "light"); } catch { /* abaikan */ }
}

// Tombol mengambang: ganti mode terang/gelap (dengan efek lingkaran) & kembali ke atas.
export default function ThemeDock() {
  const [dark, setDark] = useState(isDark);
  const [showTop, setShowTop] = useState(false);
  const [scrolling, setScrolling] = useState(false);

  useEffect(() => {
    let idle = 0;
    const onScroll = () => {
      setShowTop(window.scrollY > 600);
      setScrolling(true);
      clearTimeout(idle);
      idle = setTimeout(() => setScrolling(false), 700);
    };
    setShowTop(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(idle); window.removeEventListener("scroll", onScroll); };
  }, []);

  const toggle = (e) => {
    const next = !dark;
    const apply = () => { setTheme(next); setDark(next); };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduced) {
      const root = document.documentElement;
      root.classList.add("fx-theme-anim");
      apply();
      setTimeout(() => root.classList.remove("fx-theme-anim"), 500);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2, y = rect.top + rect.height / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const t = document.startViewTransition(() => flushSync(apply));
    t.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: "cubic-bezier(.4,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
    )).catch(() => {});
  };

  return (
    <div className={`fx-dock ${scrolling ? "is-scrolling" : ""}`} data-testid="floating-dock">
      <button type="button" className={`fx-dock-btn fx-top-btn ${showTop ? "is-visible" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Kembali ke atas" data-testid="back-to-top-button" tabIndex={showTop ? 0 : -1}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
      </button>
      <button type="button" className="fx-dock-btn" onClick={toggle} aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"} title={dark ? "Mode terang" : "Mode gelap"} data-testid="theme-toggle-button" aria-pressed={dark}>
        <svg className="fx-theme-icon moon" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.8 6.8 0 0 0 10.7 10.7z" /></svg>
        <svg className="fx-theme-icon sun" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
      </button>
    </div>
  );
}
