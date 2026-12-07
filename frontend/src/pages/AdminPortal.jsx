import { useEffect, useState } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import Icon from "../components/Icon";
import { api } from "../services/api";
import { logout } from "../services/auth";
import useCatalog, { ROLE_LABEL, invalidateCatalog } from "../services/catalog";
import { PasswordForm } from "./professional/Profile";

const NAV = [["", "Dashboard", "home"], ["akun-pengguna", "Akun Pengguna", "users"], ["professional-help", "Professional Help", "shield"], ["peer-support", "Peer Support", "comment"], ["pengaturan", "Pengaturan", "user"]];
const SPEC = { depression: "Depresi", anxiety: "Kecemasan", stress: "Stres", sleep: "Tidur", general: "Umum" };
const input = "w-full rounded-xl border border-[#dcebe6] px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#2d7471]/30";
const card = "rounded-2xl border border-[#e1ece8] bg-white p-5";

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
  return <div className="space-y-5"><h1 className="text-2xl font-extrabold">Dashboard Admin</h1>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{!data ? <div className="mt-skeleton"/> : items.map(([l, v, i]) => <div key={l} className={card}><Icon name={i} size={20} className="text-[#2d7471]"/><strong className="mt-3 block text-2xl" data-testid={`admin-stat-${i}`}>{v}</strong><span className="text-xs text-[#78918c]">{l}</span></div>)}</div></div>;
}

function Users() {
  const { data, setData, error, setError } = useLoad("/admin/users");
  const toggle = async (u) => { try { await api(`/admin/users/${u.id}`, { method: "PATCH", body: { isActive: !u.isActive } }); setData((l) => l.map((x) => (x.id === u.id ? { ...x, isActive: !u.isActive } : x))); } catch (e) { setError(e.message); } };
  return <div className="space-y-4"><h1 className="text-2xl font-extrabold">Akun Pengguna</h1>{error && <p className="mt-error">{error}</p>}
    <div className="overflow-x-auto rounded-2xl border border-[#e1ece8] bg-white"><table className="w-full text-left text-sm"><thead className="bg-[#f1f7f5] text-xs text-[#54776f]"><tr><th className="p-3">Username</th><th>E-mail</th><th>Peran</th><th>Status</th><th/></tr></thead>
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
      <aside className="bg-[#2d7471] px-5 py-5 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[260px] lg:shrink-0 lg:flex-col lg:py-7">
        <p className="text-lg font-extrabold">serasa <span className="text-xs font-semibold text-white/70">Admin</span></p>
        <nav className="mt-5 flex gap-2 overflow-x-auto lg:mt-10 lg:flex-col">{NAV.map(([to, label, icon]) => <NavLink key={to} to={`/portal-admin/${to}`} end data-testid={`admin-nav-${to || "dashboard"}`}
          className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-2xl px-4 py-3 text-sm transition hover:bg-white/10 lg:hover:translate-x-1 ${isActive ? "bg-white/15 font-bold" : "text-white/85"}`}><Icon name={icon} size={18}/>{label}</NavLink>)}</nav>
        <button onClick={signOut} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#236967] transition hover:-translate-y-0.5 lg:mt-auto" data-testid="admin-logout"><Icon name="exit" size={17}/> Keluar</button>
      </aside>
      <main className="mx-auto w-full max-w-[1300px] flex-1 p-4 sm:p-6 lg:p-8">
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
  );
}
