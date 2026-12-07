import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import useLocalStorage from "../hooks/useLocalStorage";

const nav = [
  { to: "/professional-help", label: "Beranda", icon: "home", end: true },
  { to: "/professional-help/panduan-pendaftaran", label: "Cara Pendaftaran", icon: "info" },
  { to: "/tes-mental", label: "Tes Kesehatan Mental", icon: "clipboard" },
];

export default function ProLayout() {
  const [location] = useLocalStorage("serasa:location", null);
  if (!location) return <Navigate to="/professional-help/lokasi" replace />;

  return (
    <div className="serasa-feature-shell pro-feature-shell">
      <aside className="serasa-feature-sidebar pro-feature-sidebar">
        <Link to="/dashboard" className="serasa-feature-brand"><Logo className="!text-base" /></Link>
        <div className="serasa-feature-title"><span className="serasa-feature-title-icon"><Icon name="shield" size={20}/></span><div><small>DUKUNGAN TERARAH</small><h1>Professional Help</h1><p>Temukan bantuan yang tepat.</p></div></div>
        <nav className="serasa-feature-nav" aria-label="Menu Professional Support">
          {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `serasa-feature-nav-link ${isActive ? "is-active" : ""}`}><Icon name={n.icon} size={19}/><span>{n.label}</span></NavLink>)}
        </nav>
        <div className="serasa-feature-sidebar-note"><span>✦</span><p>Mencari bantuan adalah bentuk keberanian.</p></div>
        <Link to="/dashboard" className="serasa-feature-back"><Icon name="backCircle" size={17}/> Kembali ke Dashboard</Link>
      </aside>
      <main className="serasa-feature-main pro-feature-main"><div className="serasa-feature-mobile-head"><Link to="/dashboard"><Logo className="!text-base"/></Link><span>Professional Help</span></div><Outlet context={{ location }} /></main>
    </div>
  );
}
