import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../../services/api";
import { changePassword } from "../../services/auth";

export function PasswordForm() {
  const [v, setV] = useState({ current: "", next: "" });
  const [msg, setMsg] = useState(["", ""]);
  const submit = async (e) => {
    e.preventDefault();
    try { await changePassword(v.current, v.next); setMsg(["ok", "Password berhasil diganti."]); setV({ current: "", next: "" }); }
    catch (err) { setMsg(["err", err.message]); }
  };
  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-[#e1ece8] bg-white p-6" data-testid="password-form">
      <h2 className="text-lg font-extrabold text-[#245e5b]">Ganti password</h2>
      <input type="password" placeholder="Password saat ini" value={v.current} onChange={(e) => setV({ ...v, current: e.target.value })} className="w-full rounded-xl border border-[#dcebe6] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2d7471]/30" data-testid="password-current"/>
      <input type="password" placeholder="Password baru (min. 8 karakter)" value={v.next} onChange={(e) => setV({ ...v, next: e.target.value })} className="w-full rounded-xl border border-[#dcebe6] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#2d7471]/30" data-testid="password-new"/>
      {msg[1] && <p role="alert" className={msg[0] === "ok" ? "text-sm font-semibold text-[#24764a]" : "mt-error"}>{msg[1]}</p>}
      <button className="mt-btn-primary" disabled={v.next.length < 8} data-testid="password-save">Simpan password</button>
    </form>
  );
}

export default function ProfessionalProfile() {
  const { pro, setPro } = useOutletContext();
  const [bio, setBio] = useState(pro.bio || "");
  const [topics, setTopics] = useState(pro.topics.join(", "));
  const [saved, setSaved] = useState("");
  const save = async (e) => {
    e.preventDefault();
    try { setPro(await api("/pro/me", { method: "PATCH", body: { bio, topics: topics.split(",") } })); setSaved("Profil tersimpan."); }
    catch (err) { setSaved(err.message); }
  };
  return (
    <div className="grid gap-5 lg:grid-cols-2" data-testid="pro-profile">
      <form onSubmit={save} className="space-y-3 rounded-2xl border border-[#e1ece8] bg-white p-6">
        <h2 className="text-lg font-extrabold text-[#245e5b]">Profil publik</h2>
        <p className="text-sm text-[#78918c]">{pro.name} · {pro.title} · {pro.facilityName}</p>
        <label className="block text-xs font-bold text-[#54776f]">Bio singkat<textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={600} className="mt-1 h-32 w-full rounded-xl border border-[#dcebe6] p-3 text-sm font-normal outline-none focus:ring-2 focus:ring-[#2d7471]/30" data-testid="pro-bio"/></label>
        <label className="block text-xs font-bold text-[#54776f]">Topik keahlian (pisahkan dengan koma)<input value={topics} onChange={(e) => setTopics(e.target.value)} className="mt-1 w-full rounded-xl border border-[#dcebe6] px-4 py-3 text-sm font-normal outline-none focus:ring-2 focus:ring-[#2d7471]/30" data-testid="pro-topics"/></label>
        {saved && <p className="text-sm font-semibold text-[#24764a]" role="status">{saved}</p>}
        <button className="mt-btn-primary" data-testid="pro-profile-save">Simpan profil</button>
      </form>
      <PasswordForm />
    </div>
  );
}
