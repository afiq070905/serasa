import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import Logo from "../components/Logo";
import { api } from "../services/api";
import { logout } from "../services/auth";
import useCatalog, { ROLE_LABEL, invalidateCatalog } from "../services/catalog";
import { PasswordForm } from "./professional/Profile";

const NAV = [["", "Dashboard", "home"], ["akun-pengguna", "Akun Pengguna", "users"], ["professional-help", "Professional Help", "shield"], ["peer-support", "Peer Support", "comment"], ["pengaturan", "Pengaturan", "user"]];
const SPEC = { depression: "Depresi", anxiety: "Kecemasan", stress: "Stres", sleep: "Tidur", general: "Umum" };
const input = "w-full rounded-xl border border-[#dcebe6] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#2d7471]/30";
const card = "fx-card-hover rounded-2xl border border-[#e1ece8] bg-white p-5";

function CountUp({ value }) {
  const [n, setN] = useState(0);
  const target = Number(value);
  useEffect(() => {
    if (!Number.isFinite(target)) return undefined;
    let raf = 0; const start = performance.now();
    const tick = (t) => { const p = Math.min(1, (t - start) / 1100); setN(target * (1 - Math.pow(1 - p, 3))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  if (!Number.isFinite(target)) return value;
  return Number.isInteger(target) ? Math.round(n) : n.toFixed(1);
}

function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const reload = () => api(path).then(setData).catch((e) => setError(e.message));
  useEffect(() => { reload(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [path]);
  return { data, setData, error, setError, reload };
}

function Stats() {
  const { data } = useLoad("/admin/stats");
  const items = data ? [["Pengguna", data.users, "users"], ["Profesional aktif", data.professionals, "shield"], ["Tes diselesaikan", data.assessments, "clipboard"], ["Trial chat", data.trialChats, "message"], ["Menunggu dokter", data.waitingChats, "clock"], ["Postingan", data.posts, "comment"], ["Rating trial", data.avgRating || "–", "star"]] : [];
  return <div className="space-y-5"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#8aa6a1]">Ringkasan platform</p><h1 className="mt-1 text-3xl font-extrabold">Dashboard Admin</h1></div>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{!data ? <div className="mt-skeleton"/> : items.map(([l, v, i]) => <div key={l} className="fx-stat rounded-2xl border border-[#e1ece8] bg-white p-5"><span className="fx-stat-icon"><Icon name={i} size={20}/></span><strong className="mt-4 block text-3xl font-extrabold tracking-tight" data-testid={`admin-stat-${i}`}><CountUp value={v}/></strong><span className="text-xs font-semibold text-[#78918c]">{l}</span></div>)}</div></div>;
}

function Users() {
  const { data, setData, error, setError } = useLoad("/admin/users");
  const toggle = async (u) => { try { await api(`/admin/users/${u.id}`, { method: "PATCH", body: { isActive: !u.isActive } }); setData((l) => l.map((x) => (x.id === u.id ? { ...x, isActive: !u.isActive } : x))); } catch (e) { setError(e.message); } };
  return <div className="space-y-4"><h1 className="text-2xl font-extrabold">Akun Pengguna</h1>{error && <p className="mt-error">{error}</p>}
    <p className="text-xs text-[#78918c] sm:hidden" data-testid="admin-table-scroll-hint">Geser tabel ke samping untuk melihat semua kolom →</p><div className="fx-table-wrap overflow-x-auto rounded-2xl border border-[#e1ece8] bg-white shadow-[0_18px_40px_-28px_rgba(15,74,74,.35)]"><table className="fx-table w-full min-w-[620px] text-left text-sm"><thead className="bg-[#f1f7f5] text-xs text-[#54776f]"><tr><th className="p-3">Username</th><th>E-mail</th><th>Peran</th><th>Status</th><th/></tr></thead>
      <tbody>{(data || []).map((u) => <tr key={u.id} className="border-t border-[#eef3f2]"><td className="p-3 font-semibold">{u.username}{u.google && <span className="ml-2 text-[10px] text-[#91a6a1]">Google</span>}</td><td>{u.email}</td><td>{u.role}</td><td><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${u.isActive ? "bg-[#e4f7ec] text-[#24764a]" : "bg-[#ffe4e4] text-[#a12f2f]"}`}>{u.isActive ? "Aktif" : "Nonaktif"}</span></td>
        <td className="pr-3 text-right">{u.role !== "admin" && <button onClick={() => toggle(u)} className="mt-btn-ghost !px-3 !py-1.5 !text-xs" data-testid={`admin-user-toggle-${u.id}`}>{u.isActive ? "Nonaktifkan" : "Aktifkan"}</button>}</td></tr>)}</tbody></table></div></div>;
}

const EMPTY = { name: "", title: "", role: "Psychologist", facilityId: "", specialties: [], topics: "", experienceYears: 0, email: "", password: "", bio: "" };

function ProForm({ facilities, onDone, initial }) {
  const [v, setV] = useState(initial ? { ...initial, topics: initial.topics.join(", ") } : EMPTY);
  const [error, setError] = useState("");
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setError("");
    const body = { ...v, topics: v.topics.split(","), experienceYears: Number(v.experienceYears) };
    try {
      await api(initial ? `/admin/professionals/${initial.id}` : "/admin/professionals", { method: initial ? "PATCH" : "POST", body });
      invalidateCatalog();
      onDone();
    }
    catch (err) { setError(err.message); }
  };
  return <form onSubmit={submit} className={`${card} grid gap-3 sm:grid-cols-2`} data-testid="admin-pro-form">
    <h2 className="text-lg font-extrabold text-[#245e5b] sm:col-span-2">{initial ? `Ubah ${initial.name}` : "Tambah dokter / profesional"}</h2>
    <input className={input} placeholder="Nama (mis. Dr. Sari)" value={v.name} onChange={set("name")} data-testid="admin-pro-name"/>
    <input className={input} placeholder="Gelar / jabatan (mis. Psikolog Klinis)" value={v.title} onChange={set("title")}/>
    <select className={input} value={v.role} onChange={set("role")} data-testid="admin-pro-role">{Object.entries(ROLE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    <select className={input} value={v.facilityId || ""} onChange={set("facilityId")} data-testid="admin-pro-facility"><option value="">Pilih fasilitas</option>{facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
    <div className="flex flex-wrap gap-2 sm:col-span-2"><span className="w-full text-xs font-bold text-[#54776f]">Spesialisasi (untuk rekomendasi hasil tes)</span>{Object.entries(SPEC).map(([k, l]) => <button type="button" key={k} onClick={() => setV({ ...v, specialties: v.specialties.includes(k) ? v.specialties.filter((x) => x !== k) : [...v.specialties, k] })} className={`rounded-full border px-3 py-1.5 text-xs font-bold transition ${v.specialties.includes(k) ? "border-[#2d7471] bg-[#e8f3f1] text-[#2d7471]" : "border-[#dcebe6] text-[#78918c]"}`} data-testid={`admin-pro-spec-${k}`}>{l}</button>)}</div>
    <input className={input} placeholder="Topik (pisahkan koma)" value={v.topics} onChange={set("topics")}/>
    <input className={input} type="number" min="0" placeholder="Tahun pengalaman" value={v.experienceYears} onChange={set("experienceYears")}/>
    {!initial && <><input className={input} placeholder="E-mail login dokter" value={v.email} onChange={set("email")} data-testid="admin-pro-email"/><input className={input} type="text" placeholder="Password awal (min. 8)" value={v.password} onChange={set("password")} data-testid="admin-pro-password"/></>}
    <textarea className={`${input} sm:col-span-2`} placeholder="Bio singkat" value={v.bio} onChange={set("bio")}/>
    {error && <p className="mt-error sm:col-span-2" role="alert">{error}</p>}
    <div className="flex gap-2 sm:col-span-2"><button className="mt-btn-primary" data-testid="admin-pro-save">{initial ? "Simpan" : "Buat akun & profil"}</button><button type="button" className="mt-btn-ghost" onClick={onDone}>Batal</button></div>
  </form>;
}

function FacilityEditor({ f }) {
  const [v, setV] = useState({ phone: f.phone || "", email: f.email || "", website: f.website || "", address: f.address || "" });
  const [msg, setMsg] = useState("");
  const save = async () => { try { await api(`/admin/facilities/${f.id}`, { method: "PATCH", body: v }); setMsg("Tersimpan"); } catch (e) { setMsg(e.message); } };
  return <div className={`${card} space-y-2`}><strong>{f.name}</strong>{["phone", "email", "website", "address"].map((k) => <input key={k} className={input} placeholder={{ phone: "Call center", email: "E-mail", website: "Website", address: "Alamat lengkap" }[k]} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} data-testid={`admin-fac-${f.id}-${k}`}/>)}
    <div className="flex items-center gap-3"><button onClick={save} className="mt-btn-primary !py-2 !text-xs" data-testid={`admin-fac-save-${f.id}`}>Simpan</button><span className="text-xs text-[#24764a]">{msg}</span></div></div>;
}

function Professionals() {
  const { data, reload } = useLoad("/admin/professionals");
  const { facilities } = useCatalog();
  const [form, setForm] = useState(null);
  const done = () => { setForm(null); reload(); };
  return <div className="space-y-5"><div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold">Professional Help</h1><button onClick={() => setForm("new")} className="mt-btn-primary" data-testid="admin-pro-add"><Icon name="plus" size={16}/> Tambah dokter</button></div>
    {form && <ProForm facilities={facilities} initial={form === "new" ? null : form} onDone={done}/>}
    <div className="grid gap-3 md:grid-cols-2">{(data || []).map((p) => <div key={p.id} className={`${card} flex items-start gap-3`} data-testid={`admin-pro-${p.id}`}>
      <div className="min-w-0 flex-1"><strong>{p.name}</strong><p className="text-xs text-[#78918c]">{ROLE_LABEL[p.role]} · {p.facilityName || "Tanpa fasilitas"}</p>
        <p className="mt-1 text-xs">{p.accountEmail ? <span className="text-[#24764a]">Akun: {p.accountEmail}</span> : <span className="text-[#9a6412]">Belum punya akun · trial chat nonaktif</span>}</p></div>
      <button onClick={() => setForm(p)} className="mt-btn-ghost !px-3 !py-1.5 !text-xs">Ubah</button></div>)}</div>
    <h2 className="pt-3 text-lg font-extrabold text-[#245e5b]">Kontak resmi fasilitas</h2>
    <div className="grid gap-3 md:grid-cols-3">{facilities.map((f) => <FacilityEditor key={f.id} f={f}/>)}</div></div>;
}

function Posts() {
  const { data, setData } = useLoad("/admin/posts");
  const toggle = async (p) => { await api(`/admin/posts/${p.id}`, { method: "PATCH", body: { isHidden: !p.isHidden } }); setData((l) => l.map((x) => (x.id === p.id ? { ...x, isHidden: !p.isHidden } : x))); };
  return <div className="space-y-4"><h1 className="text-2xl font-extrabold">Moderasi Peer Support</h1>
    {(data || []).map((p) => <div key={p.id} className={`${card} flex items-start gap-4 ${p.isHidden ? "opacity-60" : ""}`} data-testid={`admin-post-${p.id}`}><div className="min-w-0 flex-1"><p className="text-sm">{p.text}</p><p className="mt-2 text-xs text-[#91a6a1]">oleh {p.author} · {p.status} · {p.comments} balasan</p></div>
      <button onClick={() => toggle(p)} className="mt-btn-ghost !px-3 !py-1.5 !text-xs" data-testid={`admin-post-toggle-${p.id}`}>{p.isHidden ? "Tampilkan" : "Sembunyikan"}</button></div>)}
    {data && !data.length && <p className="text-sm text-[#78918c]">Belum ada postingan.</p>}</div>;
}

export default function AdminPortal() {
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate("/masuk", { replace: true }); };
  return (
    <div className="min-h-screen bg-[#f6faf9] text-[#173f3e] lg:flex" data-testid="admin-portal">
      <aside className="fx-portal-aside fx-admin-aside sticky top-0 z-30 flex flex-wrap items-center gap-y-3 bg-[#2d7471] px-4 py-3 text-white sm:px-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[260px] lg:shrink-0 lg:flex-col lg:flex-nowrap lg:items-stretch lg:py-7">
        <p className="fx-portal-brand flex-1 text-lg font-extrabold lg:flex-none"><Logo className="!text-xl"/><span className="fx-portal-badge">Admin</span></p>
        <nav className="fx-admin-nav order-3 -mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 sm:-mx-5 sm:w-[calc(100%+2.5rem)] sm:px-5 lg:order-none lg:mx-0 lg:mt-10 lg:w-auto lg:flex-col lg:overflow-visible lg:px-0" aria-label="Menu admin">{NAV.map(([to, label, icon]) => <NavLink key={to} to={to ? `/portal-admin/${to}` : "/portal-admin"} end data-testid={`admin-nav-${to || "dashboard"}`}
          className={({ isActive }) => `flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[13px] lg:gap-3 lg:rounded-2xl lg:px-4 lg:py-3 lg:text-sm transition hover:bg-white/10 lg:hover:translate-x-1 ${isActive ? "bg-white/15 font-bold" : "text-white/85"}`}><Icon name={icon} size={18}/>{label}</NavLink>)}</nav>
        <button onClick={signOut} aria-label="Keluar" className="order-2 inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold text-[#236967] transition hover:-translate-y-0.5 sm:px-4 lg:order-none lg:mt-auto lg:py-2.5" data-testid="admin-logout"><Icon name="exit" size={17}/><span className="hidden sm:inline">Keluar</span></button>
      </aside>
      <div className="min-w-0 flex-1">
      <div className="sticky top-0 z-20 hidden items-center justify-between border-b border-[#e1eeeb] bg-white/80 px-10 py-4 backdrop-blur-xl lg:flex">
        <div><p className="text-xs font-semibold uppercase tracking-[.2em] text-[#8aa6a1]">Admin workspace</p><p className="mt-1 text-sm font-semibold text-[#285e5b]">Kelola pengguna, profesional & komunitas SERASA</p></div>
        <span className="fx-status-live rounded-full bg-[#eaf5f1] px-3 py-2 text-xs font-semibold text-[#2d7471]" data-testid="admin-status-active"><span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-500"/>Sistem aktif</span>
      </div>
      <main className="fx-portal-main mx-auto w-full max-w-[1300px] p-4 sm:p-6 lg:p-10">
        <Routes>
          <Route index element={<Stats/>}/>
          <Route path="akun-pengguna" element={<Users/>}/>
          <Route path="professional-help" element={<Professionals/>}/>
          <Route path="peer-support" element={<Posts/>}/>
          <Route path="pengaturan" element={<div className="max-w-lg space-y-4"><h1 className="text-2xl font-extrabold">Pengaturan</h1><PasswordForm/></div>}/>
          <Route path="*" element={<Stats/>}/>
        </Routes>
      </main>
      </div>
    </div>
  );
}
