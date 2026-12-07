import { Link, Outlet, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import Photo from "../components/Photo";
import Footer from "../components/Footer";
import ScrollManager from "../components/ScrollManager";
import Icon from "../components/Icon";
import { getUser, logout } from "../services/auth";
import { useSound } from "../sound/SoundProvider";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const user = getUser();
  const name = (user && (user.name || user.username)) || "Teman";
  const sound = useSound();
  const handleLogout = () => { sound.stopAll(); logout(); navigate("/masuk", { replace: true }); };

  return (
    <div className="serasa-app-shell">
      <ScrollManager />
      <header className="serasa-dashboard-header">
        <div className="serasa-dashboard-header-inner">
          <Link to="/dashboard" aria-label="Dashboard" className="serasa-dashboard-logo"><Logo className="serasa-dashboard-logo-mark" /></Link>
          <div className="serasa-dashboard-header-label"><span className="header-label-mark"><Icon name="sparkles" size={15}/></span><span>Ruang Personal</span></div>
          <nav className="flex items-center gap-2" aria-label="Menu trial chat"><Link title="Riwayat Trial Chat" aria-label="Riwayat Trial Chat" className="inline-flex h-9 items-center gap-2 rounded-full border border-[#dcebe7] px-3 text-xs font-semibold text-[#52736c] transition hover:bg-[#edf7f3]" to="/trial-chat/riwayat"><Icon name="history" size={15}/><span className="hidden sm:inline">Riwayat</span></Link><Link title="Notifikasi Trial Chat" aria-label="Notifikasi Trial Chat" className="inline-flex h-9 items-center gap-2 rounded-full border border-[#dcebe7] px-3 text-xs font-semibold text-[#52736c] transition hover:bg-[#edf7f3]" to="/trial-chat/notifikasi"><Icon name="bell" size={15}/><span className="hidden sm:inline">Notifikasi</span></Link></nav>
          <div className="serasa-dashboard-user">
            <div className="serasa-dashboard-user-copy"><strong>{name}</strong><small>Selamat datang kembali</small></div>
            <Photo src="/images/avatar.jpg" alt="" className="serasa-dashboard-avatar" fallback={<span className="serasa-dashboard-avatar-fallback">{name[0].toUpperCase()}</span>} />
            <button onClick={handleLogout} className="serasa-logout-button" type="button" data-testid="logout-button"><Icon name="exit" size={15}/><span>Keluar</span></button>
          </div>
        </div>
      </header>
      <main className="serasa-authenticated-main"><Outlet context={{ user: { name } }} /></main>
      <Footer />
    </div>
  );
}
