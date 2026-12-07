import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../../components/Icon";
import Photo from "../../components/Photo";
import TabBar from "../../components/TabBar";
import useLocalStorage from "../../hooks/useLocalStorage";

const tabs = ["Semua", "Favorit"];

function timeAgo(t) {
  const m = Math.floor((Date.now() - t) / 60000);
  if (m < 1) return "Baru saja";
  if (m < 60) return m + " menit yang lalu";
  const h = Math.floor(m / 60);
  return h < 24 ? h + " jam yang lalu" : Math.floor(h / 24) + " hari yang lalu";
}

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useLocalStorage("serasa:pro-history", []);
  const [tab, setTab] = useState("Semua");
  const [query, setQuery] = useState("");

  const toggleFav = (proId) =>
    setHistory(history.map((h) => (h.proId === proId ? { ...h, favorite: !h.favorite } : h)));

  const list = history
    .filter(
      (h) =>
        (tab === "Semua" || h.favorite) &&
        (h.name + " " + h.lastMessage).toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => b.at - a.at);

  return (
    <div className="p-8">
      <label className="relative block">
        <span className="sr-only">Cari riwayat</span>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          className="w-full rounded-full bg-brand-50 px-6 py-3.5 text-neutral-900 shadow-md outline-none focus:ring-2 focus:ring-brand-700"
        />
        <Icon name="search" size={20} className="absolute right-5 top-1/2 -translate-y-1/2 text-neutral-400" />
      </label>

      <div className="-mx-6 mt-4">
        <TabBar tabs={tabs} value={tab} onChange={setTab} />
      </div>

      <div className="mt-6 space-y-4">
        {list.map((h) => (
          <article
            key={h.proId}
            className="relative rounded-xl bg-brand-50 shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            <button
              onClick={() =>
                navigate("/professional-help", { state: { openFacility: h.facilityId, referral: true } })
              }
              className="flex w-full items-center gap-4 p-5 pr-16 text-left"
              aria-label={"Lanjutkan dengan " + h.name}
            >
              <Photo
                src={h.photo}
                alt=""
                className="h-14 w-14 shrink-0 rounded-full object-cover"
                fallback={
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand-700 font-bold text-white">
                    {h.name.replace("Dr. ", "")[0]}
                  </span>
                }
              />
              <div className="min-w-0 flex-1 text-neutral-900">
                <h3 className="text-lg font-bold">{h.name}</h3>
                <p className="truncate text-sm">{h.lastMessage}</p>
              </div>
              <span className="self-end text-[11px] text-neutral-700">{timeAgo(h.at)}</span>
            </button>
            <button
              onClick={() => toggleFav(h.proId)}
              aria-pressed={h.favorite}
              aria-label="Tandai favorit"
              className="absolute right-5 top-4 text-neutral-900 transition hover:scale-110 active:scale-90"
            >
              <Icon name="star" fill={h.favorite} />
            </button>
          </article>
        ))}

        {list.length === 0 && (
          <p className="py-12 text-center text-sm text-neutral-500">
            {history.length === 0
              ? "Pendaftaran dilakukan melalui call center atau langsung di fasilitas. Informasi proses pendaftaran tersedia pada menu Cara Pendaftaran."
              : "Tidak ada riwayat yang cocok."}
          </p>
        )}
      </div>
    </div>
  );
}