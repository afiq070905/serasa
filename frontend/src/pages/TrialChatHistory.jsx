import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { api } from "../services/api";
import { timeAgo } from "../utils/date";

const state = { waiting: ["Menunggu profesional", "bg-amber-50 text-amber-700"], active: ["Berlangsung", "bg-emerald-50 text-emerald-700"], ended: ["Selesai", "bg-slate-100 text-slate-600"] };
export default function TrialChatHistory() {
  const [items, setItems] = useState(null); const [error, setError] = useState("");
  useEffect(() => { let live=true; const load=()=>api("/trial-chats").then(v=>{if(live)setItems(v)}).catch(e=>{if(live)setError(e.message)}); load(); const timer=setInterval(load,10000); return ()=>{live=false;clearInterval(timer)}; }, []);
  return <div className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6" data-testid="user-trial-history">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#85a19a]">RUANG PERSONAL</p><h1 className="mt-2 text-2xl font-extrabold text-[#214d48]">Riwayat Trial Chat</h1><p className="mt-1 text-sm text-[#78918c]">Lihat kembali sesi percakapan singkatmu bersama profesional.</p></div><Link to="/professional-help" className="rounded-full bg-[#2d7471] px-4 py-2.5 text-sm font-bold text-white">Cari dukungan</Link></div>
    {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    {!items && <div className="mt-skeleton h-28"/>}
    {items?.length ? <div className="grid gap-3">{items.map(c=>{const [label,cls]=state[c.status]||state.ended;return <Link to={`/trial-chat/riwayat/${c.id}`} key={c.id} className="block rounded-2xl border border-[#e2eeea] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#b9d9d0] hover:shadow-md sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-extrabold text-[#285b55]">{c.proName}</h2><p className="mt-1 text-xs text-[#8aa19a]">{timeAgo(c.startedAt)} · {c.messageCount||0} pesan</p></div><span className={`rounded-full px-3 py-1 text-[11px] font-bold ${cls}`}>{label}</span></div><p className="mt-3 line-clamp-2 text-sm text-[#718681]">{c.lastMessage||"Belum ada pesan dalam sesi ini."}</p><div className="mt-4 flex items-center justify-between border-t border-[#edf2ef] pt-3"><span className="text-xs text-[#91a49e]">{c.rating ? `Penilaian: ${c.rating}/5` : "Trial chat · 15 menit"}</span><span className="inline-flex items-center gap-1 text-xs font-bold text-[#2d7471]">{c.status === "ended" ? "Riwayat sesi" : "Buka sesi"} <Icon name="arrow" size={14}/></span></div></Link>})}</div> : items && <div className="rounded-2xl border border-dashed border-[#dcebe7] bg-white p-10 text-center"><Icon name="message" size={28} className="mx-auto text-[#91b5aa]"/><p className="mt-3 font-bold text-[#315e57]">Belum ada riwayat trial chat</p><p className="mt-1 text-sm text-[#8aa19a]">Sesi yang kamu mulai akan tercatat di halaman ini.</p></div>}
  </div>;
}
