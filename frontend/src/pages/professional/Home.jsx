import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { api } from "../../services/api";
import { timeAgo } from "../../utils/date";

const STATUS = { waiting: ["Menunggu", "bg-[#fff4e0] text-[#9a6412]"], active: ["Berlangsung", "bg-[#e4f7ec] text-[#24764a]"], ended: ["Selesai", "bg-[#eef3f2] text-[#6f8b86]"] };
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function useProChats() {
  const [chats, setChats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const load = () => api("/pro/chats").then(setChats).catch((e) => setError(e.message));
    load();
    const id = setInterval(load, 5000);
    return () => clearInterval(id);
  }, []);
  return { chats, error };
}

export function ChatRow({ c }) {
  const [label, cls] = STATUS[c.status];
  return (
    <Link to={`/portal-profesional/ruang-konsultasi/${c.id}`} data-testid={`pro-chat-row-${c.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-[#e1ece8] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#b9d9d0] hover:shadow-md">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e8d8f7] font-bold text-[#57416c]">{c.userName[0].toUpperCase()}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><strong className="text-sm">{c.userName}</strong><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${cls}`}>{label}</span>
          {c.testName && <span className="rounded-full bg-[#f1f7f5] px-2.5 py-0.5 text-[10px] font-semibold text-[#54776f]">{c.testName}: {c.testLabel}</span>}</div>
        <p className="mt-1 truncate text-xs text-[#78918c]">{c.lastMessage || "Belum ada pesan"}</p>
      </div>
      <div className="text-right text-[11px] text-[#91a6a1]">{c.status === "active" ? <strong className="text-sm text-[#2d7471]">{fmt(c.remainingSec)}</strong> : timeAgo(c.startedAt)}<Icon name="arrow" size={15} className="ml-auto mt-1 text-[#7da49a] transition group-hover:translate-x-1"/></div>
    </Link>
  );
}

export default function ProfessionalHome() {
  const { chats, error } = useProChats();
  const open = (chats || []).filter((c) => c.status !== "ended");
  const done = (chats || []).filter((c) => c.status === "ended");
  const rated = done.filter((c) => c.rating);
  const stats = [
    ["Menunggu", open.filter((c) => c.status === "waiting").length, "clock"],
    ["Berlangsung", open.filter((c) => c.status === "active").length, "message"],
    ["Selesai", done.length, "shield"],
    ["Rating rata-rata", rated.length ? (rated.reduce((s, c) => s + c.rating, 0) / rated.length).toFixed(1) : "–", "star"],
  ];
  return (
    <div className="space-y-7" data-testid="pro-home">
      <section className="relative overflow-hidden rounded-[28px] bg-[#2d7471] p-6 text-white sm:p-9">
        <span className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10"/>
        <h1 className="relative text-2xl font-extrabold sm:text-3xl">Trial chat dari pengguna SERASA</h1>
        <p className="relative mt-2 max-w-2xl text-sm leading-6 text-white/85">Balas pesan pertama untuk memulai sesi. Timer 15 menit berjalan sejak kamu bergabung. Daftar diperbarui otomatis.</p>
      </section>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{stats.map(([l, v, i]) => <div key={l} className="rounded-2xl border border-[#e1ece8] bg-white p-5"><Icon name={i} size={20} className="text-[#2d7471]"/><strong className="mt-3 block text-2xl" data-testid={`pro-stat-${i}`}>{v}</strong><span className="text-xs text-[#78918c]">{l}</span></div>)}</div>
      {error && <p className="mt-error" role="alert">{error}</p>}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-[#245e5b]">Perlu ditanggapi</h2>
        {!chats ? <div className="mt-skeleton"/> : open.length ? <div className="grid gap-3">{open.map((c) => <ChatRow key={c.id} c={c}/>)}</div>
          : <p className="rounded-2xl bg-white p-6 text-center text-sm text-[#78918c]" data-testid="pro-empty">Belum ada trial chat yang menunggu. Kamu akan melihatnya di sini begitu pengguna memulai sesi.</p>}
      </section>
    </div>
  );
}
