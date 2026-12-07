import { useMemo, useState } from "react";
import { useLocation, useNavigate, useOutletContext } from "react-router-dom";
import Button from "../../components/Button";
import FacilityCard from "../../components/FacilityCard";
import FacilityModal from "../../components/FacilityModal";
import Icon from "../../components/Icon";
import TabBar from "../../components/TabBar";
import useCatalog from "../../services/catalog";
import { Link } from "react-router-dom";
import { distanceKm } from "../../services/location";

const tabs = ["Semua", "Layanan Lainnya"];

export default function ProHome() {
  const { location } = useOutletContext();
  const routeState = useLocation().state; // dari tombol "Lanjut dengan Dr. ..." & riwayat
  const navigate = useNavigate();
  const [tab, setTab] = useState("Semua");
  const { facilities } = useCatalog();
  const [selected, setSelected] = useState(null);
  const [openedFromRoute, setOpenedFromRoute] = useState(false);

  const hasDistance = location.lat != null;
  const sorted = useMemo(
    () =>
      facilities
        .map((f) => ({ ...f, km: distanceKm(location, f) }))
        .sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity)),
    [location, facilities]
  );
  if (!openedFromRoute && routeState?.openFacility) {
    const f = sorted.find((x) => x.id === routeState.openFacility);
    if (f) { setOpenedFromRoute(true); setSelected({ facility: f, referral: !!routeState.referral }); }
  }
  const nearest = sorted.slice(0, 2);
  const others = sorted.slice(2);
  const open = (facility, referral) => setSelected({ facility, referral });

  return (
    <div className="flex flex-col lg:flex-row">
      <section className="min-w-0 flex-1">
        <div className="sticky top-0 z-10 bg-white px-8 pt-8 shadow-sm">
          <button onClick={() => navigate("/professional-help/lokasi")} title="Ubah lokasi"
            className="flex w-full items-center gap-3 rounded-xl bg-brand-700 px-5 py-4 text-left text-xl font-semibold text-white shadow-md transition hover:brightness-110 active:scale-[0.99]">
            <Icon name="pin" size={28} /> {location.label}
            <span className="ml-auto text-xs font-normal underline">Ubah</span>
          </button>
          <div className="-mx-6 mt-6"><TabBar tabs={tabs} value={tab} onChange={setTab} /></div>
        </div>

        <div className="space-y-10 p-8">
          {!hasDistance && (
            <p className="rounded-lg bg-brand-50 px-4 py-3 text-xs">
              Jarak belum tersedia untuk kode pos ini, jadi layanan ditampilkan tanpa urutan jarak.
            </p>
          )}

          {tab === "Semua" && (
            <section>
              <h2 className="text-xl font-semibold text-neutral-900">
                {hasDistance ? `Layanan terdekat dari ${location.name}` : "Layanan yang tersedia"}
              </h2>
              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                {nearest.map((f) => <FacilityCard key={f.id} facility={f} from={location.name} onOpen={open} />)}
              </div>
            </section>
          )}

          {others.length > 0 && (
            <section>
              <h2 className="text-xl font-semibold text-neutral-900">Layanan kesehatan lainnya</h2>
              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                {others.map((f) => <FacilityCard key={f.id} facility={f} from={location.name} onOpen={open} />)}
              </div>
            </section>
          )}
        </div>
      </section>

      <aside className="w-full shrink-0 space-y-4 border-l border-neutral-300 p-6 text-neutral-900 lg:w-80">
        <div className="rounded-2xl bg-brand-900 p-5 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold tracking-wide"><Icon name="clipboard" size={12}/> BARU</span>
          <h3 className="mt-3 text-sm font-semibold text-white">Belum tahu harus ke siapa?</h3>
          <p className="mt-2 text-[11px] leading-5 text-white/80">Ikuti tes kesehatan mental, lalu dapatkan rekomendasi profesional sesuai spesialisnya.</p>
          <Link to="/tes-mental" data-testid="prohome-test-cta" className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-semibold text-brand-900 transition hover:-translate-y-0.5 active:scale-95">Mulai tes <Icon name="arrow" size={14}/></Link>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-md">
          <h3 className="text-sm font-semibold">Sudah check-in dengan dirimu?</h3>
          <p className="mt-3 text-[11px]">Pantau mood dan luangkan waktu untuk menulis jurnal.</p>
          <Button to="/self-care" variant="blush" className="mt-4 !px-5 !py-3 !text-xs">› Self Care</Button>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-md">
          <h3 className="text-sm font-semibold">Butuh tempat untuk berbagi?</h3>
          <p className="mt-3 text-[11px]">Berbagi cerita dan terhubung dengan orang yang memahami.</p>
          <Button to="/peer-support" variant="lilac" className="mt-4 !px-5 !py-3 !text-xs">› Peer Support</Button>
        </div>
      </aside>

      {selected && (
        <FacilityModal key={selected.facility.id} facility={selected.facility} from={location.name}
          startReferral={selected.referral} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}