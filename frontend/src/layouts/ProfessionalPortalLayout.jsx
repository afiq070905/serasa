import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Icon from "../components/Icon";
import { api } from "../services/api";
import { logout } from "../services/auth";
import { ROLE_LABEL } from "../services/catalog";

const items = [
  { to: "/portal-profesional", label: "Trial Chat Masuk", icon: "message", end: true },
  { to: "/portal-profesional/riwayat", label: "Riwayat Sesi", icon: "history" },
  { to: "/portal-profesional/notifikasi", label: "Notifikasi", icon: "bell" },
  { to: "/portal-profesional/profil", label: "Profil & Pengaturan", icon: "user" },
];

export default function ProfessionalPortalLayout() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [pro, setPro] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/pro/me").then(setPro).catch((e) => setError(e.message)); }, []);
  const initials = (pro?.name || "Dr").replace(/^dr\.\s*/i, "").slice(0, 2).toUpperCase();
  const signOut = () => { logout(); navigate("/masuk", { replace: true }); };

  const nav = (mobile) => items.map((item) => (
    <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setMenuOpen(false)} data-testid={`pro-nav-${item.icon}${mobile ? "-m" : ""}`}
      className={({ isActive }) => mobile
        ? `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${isActive ? "bg-[#e8f3f1] font-bold text-[#205e5b]" : "text-[#56716e] hover:bg-[#f3f8f7]"}`
        : `group flex items-center gap-3 rounded-2xl px-4 py-3.5 text-[15px] transition-all duration-200 hover:translate-x-1 hover:bg-white/10 ${isActive ? "bg-white/15 font-bold shadow-inner" : "text-white/85"}`}>
      <Icon name={item.icon} size={mobile ? 18 : 20} className="transition-transform group-hover:scale-110" />{item.label}
    </NavLink>
  ));

  return (
    <div className="min-h-screen bg-[#f6faf9] text-[#173f3e] lg:flex">
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[272px] lg:shrink-0 lg:flex-col fx-portal-aside lg:bg-[#2d7471] lg:px-6 lg:py-7 lg:text-white">
        <Link to="/portal-profesional" className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/10">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-lg font-bold">{initials}</span>
          <span><strong className="block text-lg" data-testid="pro-portal-name">{pro?.name || "Memuat..."}</strong><small className="text-white/75">{ROLE_LABEL[pro?.role] || "Profesional"}</small></span>
        </Link>
        <nav className="mt-12 space-y-2" aria-label="Navigasi profesional">{nav(false)}</nav>
        <div className="mt-auto rounded-2xl border border-white/15 bg-white/10 p-4">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-white/65">Serasa workspace</p>
          <p className="mt-2 text-sm leading-6 text-white/90">{pro?.facilityName || "Ruang kerja yang mendukung layanan penuh empati."}</p>
          <button onClick={signOut} data-testid="pro-logout" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#236967] transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95">
            <Icon name="exit" size={17}/> Keluar
          </button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-[#dcebe7] bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-6 lg:hidden">
          <div className="flex items-center justify-between">
            <Link to="/portal-profesional" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#2d7471] text-sm font-bold text-white">{initials}</span>
              <span><strong className="block text-sm">{pro?.name}</strong><small className="text-xs text-[#66817d]">Professional workspace</small></span>
            </Link>
            <button onClick={() => setMenuOpen((v) => !v)} aria-label="Buka navigasi" aria-expanded={menuOpen} className="grid h-10 w-10 place-items-center rounded-xl border border-[#dcebe7] transition hover:bg-[#e8f3f1] active:scale-95">
              <Icon name={menuOpen ? "close" : "menu"} size={21}/>
            </button>
          </div>
          {menuOpen && <nav className="grid gap-1 pt-3">{nav(true)}<button onClick={signOut} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-[#2d7471] hover:bg-[#f3f8f7]"><Icon name="exit" size={18}/>Keluar</button></nav>}
        </header>
        <div className="hidden items-center justify-between sticky top-0 z-20 border-b border-[#e1eeeb] bg-white/80 px-8 py-4 backdrop-blur-xl lg:flex">
          <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#8aa6a1]">Professional workspace</p><p className="mt-1 text-sm font-semibold text-[#285e5b]">Selamat bekerja, {pro?.name || ""}</p></div>
          <span className="fx-status-live rounded-full bg-[#eaf5f1] px-3 py-2 text-xs font-semibold text-[#2d7471]" data-testid="pro-status-active"><span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500"/>Status aktif</span>
        </div>
        <main className="fx-portal-main mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8">
          {error ? <p className="mt-error" role="alert">{error}</p> : pro && <Outlet context={{ pro, setPro }} />}
        </main>
      </div>
    </div>
  );
}
