import { useEffect, useState } from "react";
import Button from "./Button";
import Icon from "./Icon";
import Photo from "./Photo";
import ProfessionalCard from "./ProfessionalCard";
import useCatalog from "../services/catalog";
import { formatKm } from "../services/location";

export default function FacilityModal({ facility, from, startReferral = false, onClose }) {
  const [expanded, setExpanded] = useState(false);
  const [referralOpen, setReferralOpen] = useState(startReferral);
  const { professionals } = useCatalog();
  const pros = professionals.filter((p) => facility.proIds.includes(p.id));
  const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(facility.address || facility.name);
  const hasPhone = Boolean(facility.phone && !/0000|example/i.test(facility.phone));
  const hasEmail = Boolean(facility.email && !/example/i.test(facility.email));
  const hasWebsite = Boolean(facility.website && !/example/i.test(facility.website));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-[2px] animate-[fade-in_.2s_ease-out]" data-testid="facility-modal" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="fac-title"
        onClick={(e) => e.stopPropagation()}
        className={
          "max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-3xl bg-white text-neutral-900 transition-[max-width] duration-300 " +
          (expanded ? "max-w-5xl" : "max-w-3xl")
        }
      >
        <div className="relative border-b-2 border-brand-700">
          <div className="absolute right-5 top-5 z-10 flex gap-3">
            <button
              onClick={() => setExpanded(!expanded)}
              aria-label={expanded ? "Perkecil" : "Perbesar"}
              className="grid h-9 w-9 place-items-center rounded-full bg-white/80 transition hover:scale-110 hover:bg-[#e8f3f1]" data-testid="facility-expand"
            >
              <Icon name="expand" />
            </button>
            <button onClick={onClose} aria-label="Tutup" className="grid h-9 w-9 place-items-center rounded-full bg-white/80 transition hover:rotate-90 hover:bg-[#e8f3f1]" data-testid="facility-close">
              <Icon name="close" />
            </button>
          </div>
          <div className="grid h-56 place-items-center px-8">
            <Photo
              src={facility.logo}
              alt={"Logo " + facility.name}
              className="max-h-36 object-contain"
              fallback={<span className="text-3xl font-bold text-brand-700">{facility.name}</span>}
            />
          </div>
        </div>

        <div className="p-8">
          <h2 id="fac-title" className="text-3xl font-bold">{facility.name}</h2>
          <p className="mt-2">
            {facility.km != null ? formatKm(facility.km) + " km dari " + from : "Jarak belum tersedia"}
          </p>
          <a href={mapsUrl} target="_blank" rel="noreferrer" className="text-sm text-red-600 hover:underline">
            Lihat Lokasi
          </a>

          <button
            onClick={() => setReferralOpen(!referralOpen)}
            aria-expanded={referralOpen}
            className="mt-5 flex w-full items-center gap-2 border-y border-neutral-400 py-3 text-left text-sm font-semibold"
          >
            <Icon name="info" size={20} /> Cara Pendaftaran
            <span
              className={"ml-auto transition-transform duration-300 " + (referralOpen ? "rotate-180" : "")}
              aria-hidden="true"
            >
              ⌄
            </span>
          </button>
          <div
            className={
              "grid transition-all duration-300 " +
              (referralOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
            }
          >
            <div className="overflow-hidden">
              <div className="space-y-4 py-4">
                <div className="rounded-2xl border border-[#dcebe6] bg-[#f4f9f7] p-4">
                  <div className="flex items-center gap-2 font-bold text-[#245e5b]"><Icon name="phone" size={18}/> Melalui Call Center</div>
                  <p className="mt-2 text-sm leading-6 text-[#66817b]">Hubungi call center resmi fasilitas untuk menanyakan layanan, persyaratan, ketersediaan, dan jadwal pendaftaran. Petugas fasilitas akan membantu proses pendaftaran.</p>
                  {hasPhone ? <a href={"tel:" + facility.phone} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#2d7471] px-4 py-2.5 text-xs font-bold text-white transition hover:-translate-y-0.5 hover:shadow-md"><Icon name="phone" size={15}/> Hubungi {facility.phone}</a> : <p className="mt-3 rounded-xl bg-white px-3 py-2 text-xs text-[#8a7770]">Nomor call center belum dicantumkan. Silakan cek kanal resmi fasilitas sebelum menghubungi.</p>}
                </div>
                <div className="rounded-2xl border border-[#eadff1] bg-[#faf6fc] p-4">
                  <div className="flex items-center gap-2 font-bold text-[#73558c]"><Icon name="pin" size={18}/> Datang langsung ke lokasi</div>
                  <p className="mt-2 text-sm leading-6 text-[#7e7189]">Kamu juga dapat datang langsung ke fasilitas dan menuju bagian pendaftaran atau layanan kesehatan mental. Petugas di lokasi akan memberikan informasi proses selanjutnya.</p>
                  <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-[#73558c] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"><Icon name="pin" size={15}/> Lihat lokasi di peta</a>
                </div>
                <p className="text-xs leading-5 text-[#8aa09c]">Pendaftaran dan penentuan jadwal dilakukan oleh petugas fasilitas melalui call center atau secara langsung. SERASA tidak menyediakan booking maupun pendaftaran mandiri melalui website.</p>
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-4 leading-relaxed">
            {facility.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>

          <h3 className="mt-10 text-2xl font-bold">Kenali profesional kami</h3>
          <p className="mt-1 text-sm text-[#78918c]">Coba trial chat 15 menit untuk berkenalan sebelum mendaftar konsultasi resmi.</p>
          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            {pros.map((p) => (
              <ProfessionalCard key={p.id} pro={p} />
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-[#dcebe6] bg-[#f7faf9] p-5">
            <h3 className="font-extrabold text-[#245e5b]">Informasi kontak fasilitas</h3>
            <p className="mt-1 text-sm leading-6 text-[#78918c]">Gunakan kanal resmi fasilitas untuk menanyakan proses pendaftaran. Tidak ada formulir booking atau pendaftaran online di SERASA.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              {hasPhone && <Button href={"tel:" + facility.phone} className="gap-2"><Icon name="phone" size={18}/> Call Center</Button>}
              {hasEmail && <Button href={"mailto:" + facility.email} className="gap-2"><Icon name="mail" size={18}/> Email fasilitas</Button>}
              {hasWebsite && <Button href={facility.website} target="_blank" rel="noreferrer" className="gap-2"><Icon name="globe" size={18}/> Website resmi</Button>}
              <Button href={mapsUrl} target="_blank" rel="noreferrer" className="gap-2"><Icon name="pin" size={18}/> Petunjuk lokasi</Button>
            </div>
            {!hasPhone && <p className="mt-3 text-xs text-[#9a7a68]">Kontak call center resmi belum tersedia di data aplikasi. Nomor kontak perlu dilengkapi oleh pengelola SERASA.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}