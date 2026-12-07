import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Logo from "./Logo";

const links = [
  { to: "/", label: "Beranda", key: "home" },
  { to: "/#cari-dukungan", label: "Cari Dukungan", key: "support", anchor: "cari-dukungan" },
  { to: "/tentang", label: "Tentang", key: "about" },
  { to: "/#kontak", label: "Hubungi Kami", key: "contact", anchor: "kontak" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeKey, setActiveKey] = useState("home");
  const location = useLocation();

  useEffect(() => {
    let frame = 0;

    const updateNavigation = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);

        if (location.pathname === "/tentang") {
          setActiveKey("about");
          return;
        }
        if (location.pathname !== "/") {
          setActiveKey("");
          return;
        }

        // Scrollspy: pilih bagian landing page yang sudah memasuki area baca,
        // bukan hanya bagian yang tepat menyentuh garis di bawah navbar.
        const activationLine = Math.min(window.innerHeight * 0.62, 520);
        const contact = document.getElementById("kontak");
        const support = document.getElementById("cari-dukungan");
        const contactTop = contact?.getBoundingClientRect().top ?? Infinity;
        const supportTop = support?.getBoundingClientRect().top ?? Infinity;

        if (contact && contactTop <= activationLine) {
          setActiveKey("contact");
        } else if (support && supportTop <= activationLine) {
          setActiveKey("support");
        } else {
          setActiveKey("home");
        }
      });
    };

    updateNavigation();
    window.addEventListener("scroll", updateNavigation, { passive: true });
    window.addEventListener("resize", updateNavigation);
    window.addEventListener("hashchange", updateNavigation);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateNavigation);
      window.removeEventListener("resize", updateNavigation);
      window.removeEventListener("hashchange", updateNavigation);
    };
  }, [location.pathname, location.hash]);

  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  const renderLink = (item) => (
    <Link
      key={item.key}
      to={item.to}
      className={`serasa-nav-link ${activeKey === item.key ? "is-active" : ""}`}
      aria-current={activeKey === item.key ? "page" : undefined}
      onClick={() => {
        setOpen(false);
        if (item.key === "home" && location.pathname === "/") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      <span>{item.label}</span>
    </Link>
  );

  return (
    <header className={`serasa-site-header sticky top-0 z-50 text-white ${scrolled ? "is-scrolled" : ""}`}>
      <div className="serasa-nav-inner mx-auto flex h-[82px] w-full items-center justify-between px-6 xl:px-10">
        <Link to="/" aria-label="Serasa beranda" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <Logo />
        </Link>

        <nav className="serasa-nav-desktop hidden items-center gap-2 md:flex" aria-label="Navigasi utama">
          {links.map(renderLink)}
        </nav>

        <div className="serasa-nav-actions hidden items-center gap-4 md:flex">
          <Link to="/masuk" className="serasa-login-link">Masuk</Link>
          <Link to="/mulai" className="serasa-nav-cta">
            Mulai Sekarang <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <button
          type="button"
          className="serasa-mobile-toggle"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="serasa-mobile-navigation"
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="serasa-mobile-navigation" className="serasa-mobile-menu flex animate-fade-up flex-col gap-2 px-6 py-5 md:hidden" aria-label="Navigasi mobile">
          {links.map(renderLink)}
          <div className="serasa-mobile-actions">
            <Link to="/masuk" className="serasa-mobile-login" onClick={() => setOpen(false)}>Masuk</Link>
            <Link to="/mulai" className="serasa-mobile-cta" onClick={() => setOpen(false)}>
              Daftar / Mulai Sekarang <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
