import { useEffect, useState } from "react";
import TabBar from "../../components/TabBar";
import Icon from "../../components/Icon";
import { api } from "../../services/api";
import { timeAgo } from "../../utils/date";

const tabs = ["Semua", "Postingan baru", "Balasan"];

export default function Notifications() {
  const [tab, setTab] = useState("Semua");
  const [items, setItems] = useState(null);
  useEffect(() => {
    let live = true;
    const load = () => api("/notifications").then((data) => { if (live) setItems(data); }).catch(() => { if (live) setItems([]); });
    load();
    const timer = setInterval(load, 5000);
    api("/notifications/read", { method: "PATCH" }).catch(() => {});
    return () => { live = false; clearInterval(timer); };
  }, []);
  const list = (items || []).filter((n) => tab === "Semua" || (tab === "Postingan baru" ? n.type === "new_post" : n.type === "reply"));
  return (
    <>
      <div className="sticky top-0 z-10 bg-white pt-4 shadow-sm"><TabBar tabs={tabs} value={tab} onChange={setTab} /></div>
      <div className="mx-auto max-w-2xl space-y-4 p-6" data-testid="peer-notifications">
        {!items && <div className="mt-skeleton"/>}
        {list.map((n, i) => (
          <article key={i} className="animate-fade-up rounded-2xl bg-[#faf5ff] p-5 shadow-md">
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] ${n.type === "new_post" ? "bg-emerald-50 text-emerald-700" : "bg-lilac/30 text-purple-800"}`}><Icon name={n.type === "new_post" ? "message" : "comment"} size={11}/> {n.type === "new_post" ? "Ada cerita baru di Peer Support" : "Seseorang membalas postinganmu"}</span>
            {n.text && <p className="mt-3 text-sm text-neutral-900">“{n.text}”</p>}
            <div className="mt-3 rounded-lg border-l-4 border-purple-700 bg-lilac/20 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-neutral-600">Postingan Anda</p><p className="line-clamp-2 text-xs text-neutral-700">{n.postText}</p></div>
            <p className="mt-2 text-[11px] text-neutral-500">{timeAgo(n.createdAt)}</p>
          </article>
        ))}
        {items && list.length === 0 && <p className="py-10 text-center text-sm text-neutral-500">Belum ada notifikasi.</p>}
      </div>
    </>
  );
}
