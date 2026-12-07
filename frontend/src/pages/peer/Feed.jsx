import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Icon from "../../components/Icon";
import Button from "../../components/Button";
import TabBar from "../../components/TabBar";
import PostCard from "../../components/PostCard";
import ComposeModal from "../../components/ComposeModal";

const tabs = ["Semua", "Mindfulness", "Burnout"];
const trending = ["Mindfulness", "Burnout", "SelfCare", "MentalHealth", "Productivity"];

export default function Feed() {
  const { posts, loading, addPost, react } = useOutletContext();
  const [tab, setTab] = useState("Semua");
  const [query, setQuery] = useState("");
  const [composeOpen, setComposeOpen] = useState(false);

  const visible = useMemo(
    () =>
      posts.filter(
        (p) =>
          (tab === "Semua" || p.tags.includes(tab)) &&
          (p.text + " " + p.tags.join(" ")).toLowerCase().includes(query.toLowerCase())
      ),
    [posts, tab, query]
  );

  return (
    <div className="flex flex-col lg:flex-row">
      <section className="min-w-0 flex-1">
        <div className="sticky top-0 z-10 bg-white shadow-sm">
          <div className="flex items-center gap-3 px-6 pt-6">
            <label className="relative flex-1">
              <span className="sr-only">Cari cerita</span>
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search"
                className="w-full rounded-full bg-[#faf5ff] px-5 py-3 text-sm text-neutral-900 shadow-md outline-none focus:ring-2 focus:ring-lilac" />
              <Icon name="search" size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400" />
            </label>
            <button onClick={() => setComposeOpen(true)}
              data-testid="peer-compose-open" className="flex items-center gap-1 rounded-full bg-lilac px-5 py-3 text-xs font-bold text-neutral-900 transition hover:brightness-95 active:scale-95">
              <Icon name="plus" size={16} /> Cerita
            </button>
          </div>
          <TabBar tabs={tabs} value={tab} onChange={setTab} />
        </div>

        <div className="space-y-5 p-6">
          {loading && <div className="mt-skeleton"/>}
          {visible.map((p) => <PostCard key={p.id} post={p} onReact={react} />)}
          {!loading && visible.length === 0 && <p className="py-10 text-center text-sm text-neutral-500">Belum ada cerita yang cocok.</p>}
        </div>
      </section>

      <aside className="w-full shrink-0 space-y-4 p-6 text-neutral-900 lg:w-72">
        <div className="rounded-2xl bg-white p-5 shadow-md">
          <h2 className="font-semibold">Trending Topic</h2>
          <ul className="mt-4 space-y-3">
            {trending.map((t) => (
              <li key={t}>
                <button onClick={() => setQuery(query === t ? "" : t)}
                  className={`text-sm font-bold transition hover:text-purple-700 ${query === t ? "text-purple-700" : ""}`}>#{t}</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-md">
          <h3 className="text-xs font-semibold">Merasa butuh bantuan lebih lanjut?</h3>
          <p className="mt-2 text-[10px]">Dapatkan dukungan dari profesional yang sesuai dengan kebutuhanmu.</p>
          <Button to="/professional-help" className="mt-4 !px-4 !py-2 !text-[10px]">› Professional Help</Button>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-md">
          <h3 className="text-xs font-semibold">Sudah check-in dengan dirimu?</h3>
          <p className="mt-2 text-[10px]">Pantau mood dan luangkan waktu untuk menulis jurnal.</p>
          <Button to="/self-care" variant="blush" className="mt-4 !px-4 !py-2 !text-[10px]">› Self Care</Button>
        </div>
      </aside>

      <ComposeModal open={composeOpen} onClose={() => setComposeOpen(false)} onSubmit={addPost} />
    </div>
  );
}