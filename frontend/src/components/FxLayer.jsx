import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import ThemeDock from "./ThemeDock";

const REVEAL = [
  "main article", "main form", "main table", "main blockquote", "main h1", "main h2",
  "main [class*='-card']", "main .rounded-2xl", "main .rounded-3xl", "main .sc-panel", "main .sc-stat",
  "main .sc-choice", "main .sc-promo", "main .serasa-quick-start", "main section > p", ".sc-journal-right > *",
  "footer .max-w-6xl > *",
].join(",");
const SKIP = "[role='dialog'], .fixed, .sc-modal-backdrop, .sr-mini, .fx-dock, header, .animate-fade-up, [data-no-fx]";
const TILT = ".dash-feature-card, .mt-test-card, .about-aside-card, .serasa-quick-start, .fx-stat, .sc-stat";
const MAGNET = ".serasa-nav-cta, .serasa-primary-cta, .serasa-quick-start-button, .onboarding-primary, .serasa-mobile-cta";
const HOVERABLE = "a, button, [role='button'], [role='tab'], summary, label, select, input[type='checkbox'], input[type='radio']";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useReveal(pathname) {
  useEffect(() => {
    if (reduced()) return undefined;
    const root = document.documentElement;
    root.classList.add("fx-ready");
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty("--fx-delay", `${Math.min(i++, 6) * 70}ms`);
        e.target.classList.add("fx-in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -40px 0px" });
    let timer = 0;
    const scan = () => {
      document.querySelectorAll(REVEAL).forEach((el) => {
        if (el.dataset.fxSeen || el.closest(SKIP)) return;
        if (el.parentElement?.closest(".fx-reveal")) { el.dataset.fxSeen = "1"; return; }
        el.dataset.fxSeen = "1";
        el.classList.add("fx-reveal");
      });
      document.querySelectorAll(".fx-reveal:not(.fx-in)").forEach((el) => io.observe(el));
      document.querySelectorAll(TILT).forEach((el) => el.classList.add("fx-tilt"));
    };
    const schedule = () => { clearTimeout(timer); timer = setTimeout(scan, 90); };
    const atBottom = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) {
        document.querySelectorAll(".fx-reveal:not(.fx-in)").forEach((el) => el.classList.add("fx-in"));
      }
    };
    window.addEventListener("scroll", atBottom, { passive: true });
    scan();
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });
    // Jaring pengaman: tidak ada elemen yang tertinggal tersembunyi
    const safety = setTimeout(() => document.querySelectorAll(".fx-reveal:not(.fx-in)").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("fx-in");
    }), 1800);
    return () => { window.removeEventListener("scroll", atBottom); io.disconnect(); mo.disconnect(); clearTimeout(timer); clearTimeout(safety); };
  }, [pathname]);
}

function usePageEnter(pathname) {
  const first = useRef(true);
  useEffect(() => {
    if (reduced()) return;
    const target = document.querySelector("main") || document.getElementById("root");
    if (!target) return;
    target.classList.remove("fx-page-in");
    void target.offsetWidth;
    target.classList.add("fx-page-in");
    const done = () => target.classList.remove("fx-page-in");
    target.addEventListener("animationend", done, { once: true });
    first.current = false;
    requestAnimationFrame(() => document.querySelector(".fx-admin-nav [aria-current='page']")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }));
  }, [pathname]);
}

function usePointerFx(cursorRef, dotRef) {
  useEffect(() => {
    if (reduced()) return undefined;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const root = document.documentElement;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, tiltEl = null, magEl = null;
    const loop = () => {
      cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      if (cursorRef.current) cursorRef.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    if (fine) raf = requestAnimationFrame(loop);
    const resetTilt = () => { if (tiltEl) { tiltEl.style.rotate = ""; tiltEl.classList.remove("is-tilting"); tiltEl = null; } };
    const resetMag = () => { if (magEl) { magEl.style.translate = ""; magEl = null; } };
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      if (fine) {
        root.classList.add("fx-has-mouse");
        if (dotRef.current) dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        cursorRef.current?.classList.toggle("is-hover", !!e.target.closest?.(HOVERABLE));
      }
      const hero = e.target.closest?.(".serasa-hero");
      if (hero) {
        const r = hero.getBoundingClientRect();
        hero.style.setProperty("--px", ((x - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty("--py", ((y - r.top) / r.height - 0.5).toFixed(3));
      }
      const glow = e.target.closest?.(".sc-choice");
      if (glow) {
        const r = glow.getBoundingClientRect();
        glow.style.setProperty("--mx", `${x - r.left}px`);
        glow.style.setProperty("--my", `${y - r.top}px`);
      }
      const t = fine && e.target.closest?.(".fx-tilt");
      if (t !== tiltEl) resetTilt();
      if (t) {
        const r = t.getBoundingClientRect();
        const dx = (x - r.left) / r.width - 0.5, dy = (y - r.top) / r.height - 0.5;
        tiltEl = t; t.classList.add("is-tilting");
        t.style.rotate = `${(-dy).toFixed(3)} ${dx.toFixed(3)} 0 ${(Math.hypot(dx, dy) * 7).toFixed(2)}deg`;
      }
      const m = fine && e.target.closest?.(MAGNET);
      if (m !== magEl) resetMag();
      if (m) {
        const r = m.getBoundingClientRect();
        magEl = m; m.classList.add("fx-magnetic");
        m.style.translate = `${((x - r.left - r.width / 2) * 0.22).toFixed(1)}px ${((y - r.top - r.height / 2) * 0.3).toFixed(1)}px`;
      }
    };
    const down = (e) => {
      cursorRef.current?.classList.add("is-down");
      if (!e.target.closest?.("a, button, [role='button'], [role='tab']")) return;
      const b = document.createElement("span");
      b.className = "fx-burst";
      b.style.left = `${e.clientX}px`; b.style.top = `${e.clientY}px`;
      document.body.appendChild(b);
      setTimeout(() => b.remove(), 650);
    };
    const up = () => cursorRef.current?.classList.remove("is-down");
    const leave = () => { root.classList.remove("fx-has-mouse"); resetTilt(); resetMag(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("mouseleave", leave);
    };
  }, [cursorRef, dotRef]);
}

function useScrollProgress(barRef) {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (barRef.current) barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [barRef]);
}

// Lapisan efek global: reveal saat scroll, transisi halaman, kursor, tilt, magnet & progress bar.
export default function FxLayer() {
  const { pathname } = useLocation();
  const cursor = useRef(null), dot = useRef(null), bar = useRef(null);
  useReveal(pathname);
  usePageEnter(pathname);
  usePointerFx(cursor, dot);
  useScrollProgress(bar);
  return (
    <>
      <div ref={bar} className="fx-progress" aria-hidden="true" />
      <div ref={cursor} className="fx-cursor" aria-hidden="true" />
      <div ref={dot} className="fx-cursor-dot" aria-hidden="true" />
      <ThemeDock />
    </>
  );
}
