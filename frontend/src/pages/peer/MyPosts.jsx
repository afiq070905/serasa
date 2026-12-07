import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import TabBar from "../../components/TabBar";
import PostCard from "../../components/PostCard";

const tabs = ["Semua", "Draft", "Arsip"];
const statusOf = { Draft: "draft", Arsip: "archive" };

export default function MyPosts() {
  const { mine, react, setStatus, remove } = useOutletContext();
  const [tab, setTab] = useState("Semua");
  const list = mine.filter((p) => (tab === "Semua" ? p.status === "published" : p.status === statusOf[tab]));
  const actions = (p) => [
    p.status !== "published" && { label: "Publikasikan", onClick: () => setStatus(p.id, "published") },
    p.status !== "archive" && { label: "Arsipkan", onClick: () => setStatus(p.id, "archive") },
    { label: "Hapus", onClick: () => remove(p.id) },
  ].filter(Boolean);
  return (
    <>
      <div className="sticky top-0 z-10 bg-white pt-4 shadow-sm"><TabBar tabs={tabs} value={tab} onChange={setTab} /></div>
      <div className="mx-auto max-w-2xl space-y-5 p-6">
        {list.map((p) => <PostCard key={p.id} post={p} onReact={react} actions={actions(p)} />)}
        {list.length === 0 && <p className="py-10 text-center text-sm text-neutral-500">Belum ada postingan di sini.</p>}
      </div>
    </>
  );
}
