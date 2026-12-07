import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import { Link, NavLink, Outlet } from "react-router-dom";
import Icon from "../components/Icon";
import Logo from "../components/Logo";

const nav = [
  { to: "/peer-support", label: "Beranda", icon: "home", end: true },
  { to: "/peer-support/notifikasi", label: "Notifikasi", icon: "bell" },
  { to: "/peer-support/post-saya", label: "Post Saya", icon: "user" },
];

export default function PeerLayout() {
  const [posts, setPosts] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(() => Promise.all([api("/posts"), api("/posts?scope=mine")])
    .then(([feed, own]) => { setPosts(feed); setMine(own); setError(""); }).catch((e) => setError(e.message)).finally(() => setLoading(false)), []);
  useEffect(() => { reload(); }, [reload]);
  const replace = (post) => { const up = (l) => l.map((p) => (p.id === post.id ? post : p)); setPosts(up); setMine(up); };
  const addPost = async (text, status = "published") => { await api("/posts", { method: "POST", body: { text, status } }); reload(); };
  const react = (id, type) => api(`/posts/${id}/react`, { method: "POST", body: { type } }).then(replace).catch((e) => setError(e.message));
  const setStatus = (id, status) => api(`/posts/${id}`, { method: "PATCH", body: { status } }).then(reload).catch((e) => setError(e.message));
  const remove = (id) => api(`/posts/${id}`, { method: "DELETE" }).then(reload).catch((e) => setError(e.message));

  return (
    <div className="serasa-feature-shell peer-feature-shell">
      <aside className="serasa-feature-sidebar peer-feature-sidebar">
        <Link to="/dashboard" className="serasa-feature-brand"><Logo className="!text-base" /></Link>
        <div className="serasa-feature-title"><span className="serasa-feature-title-icon"><Icon name="users" size={20}/></span><div><small>RUANG KOMUNITAS</small><h1>Peer Support</h1><p>Berbagi dan saling menguatkan.</p></div></div>
        <nav className="serasa-feature-nav" aria-label="Menu Peer Support">
          {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `serasa-feature-nav-link ${isActive ? "is-active" : ""}`}><Icon name={n.icon} size={19}/><span>{n.label}</span>{n.label === "Notifikasi" && <i className="serasa-nav-indicator"/>}</NavLink>)}
        </nav>
        <div className="serasa-feature-sidebar-note"><span>✦</span><p>Ruang untuk didengar, bukan dihakimi.</p></div>
        <Link to="/dashboard" className="serasa-feature-back"><Icon name="backCircle" size={17}/> Kembali ke Dashboard</Link>
      </aside>
      <main className="serasa-feature-main peer-feature-main"><div className="serasa-feature-mobile-head"><Link to="/dashboard"><Logo className="!text-base"/></Link><span>Peer Support</span></div>{error && <p className="mt-error mx-6" role="alert">{error}</p>}<Outlet context={{ posts, mine, loading, addPost, react, setStatus, remove }} /></main>
    </div>
  );
}
