import Icon from "../../components/Icon";
import { ChatRow, useProChats } from "./Home";

export default function ProfessionalHistory() {
  const { chats } = useProChats();
  const done = (chats || []).filter((c) => c.status === "ended");
  return (
    <div className="space-y-5" data-testid="pro-history">
      <div><h1 className="text-2xl font-extrabold">Riwayat sesi trial chat</h1><p className="mt-1 text-sm text-[#78918c]">Sesi yang sudah selesai beserta rating dari pengguna.</p></div>
      {!chats ? <div className="mt-skeleton"/> : done.length ? (
        <div className="grid gap-3">{done.map((c) => <div key={c.id} className="relative"><ChatRow c={c}/>{c.rating && <span className="absolute right-14 top-3 inline-flex items-center gap-1 text-xs font-bold text-[#c48a1d]"><Icon name="star" size={12} fill/> {c.rating}</span>}</div>)}</div>
      ) : <p className="rounded-2xl bg-white p-6 text-center text-sm text-[#78918c]">Belum ada sesi yang selesai.</p>}
    </div>
  );
}
