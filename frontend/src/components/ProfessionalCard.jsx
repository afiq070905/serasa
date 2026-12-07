import { Link } from "react-router-dom";
import Icon from "./Icon";
import Photo from "./Photo";
import { ROLE_LABEL } from "../services/catalog";

export default function ProfessionalCard({ pro, assessmentId, highlight = false }) {
  const initials = pro.name.replace(/^dr\.\s*/i, "").slice(0, 2).toUpperCase();
  const chatUrl = `/professional-help/chat/${pro.id}${assessmentId ? `?asesmen=${assessmentId}` : ""}`;

  return (
    <article data-testid={`pro-card-${pro.id}`} className={`group h-full overflow-hidden rounded-2xl border bg-white shadow-[0_8px_24px_rgba(25,78,72,.05)] transition duration-300 hover:-translate-y-1 hover:border-[#b9d9d0] hover:shadow-[0_18px_38px_rgba(25,78,72,.12)] ${highlight ? "border-[#2d7471] ring-2 ring-[#2d7471]/15" : "border-[#e3efec]"}`}>
      <div className="relative h-40 overflow-hidden bg-[#eaf5f1]">
        <Photo
          src={pro.photo}
          alt={"Foto " + pro.name}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
          fallback={<div className="grid h-full place-items-center bg-gradient-to-br from-[#e8f3f1] to-[#f4ebfd] text-4xl font-extrabold text-[#2d7471] transition duration-500 group-hover:scale-105">{initials}</div>}
        />
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#286c67] shadow-sm backdrop-blur">
          <Icon name="shield" size={13}/> {highlight ? "Paling sesuai" : "Mitra profesional"}
        </span>
        {pro.rating > 0 && <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-[#173f3e] shadow-sm backdrop-blur"><Icon name="star" size={12} fill className="text-[#f2b347]"/> {Number(pro.rating).toFixed(1)}</span>}
      </div>
      <div className="p-4 sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-[.12em] text-[#8aa09c]">{ROLE_LABEL[pro.role] || pro.role}{pro.experienceYears ? ` · ${pro.experienceYears} th pengalaman` : ""}</p>
        <h3 className="mt-1 text-base font-extrabold text-[#173f3e]">{pro.name}</h3>
        {pro.facilityName && <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6f8b86]"><Icon name="pin" size={12}/> {pro.facilityName}</p>}
        <div className="mt-3 flex min-h-12 flex-wrap content-start gap-1.5">
          {pro.topics.slice(0, 4).map((t) => <span key={t} className="rounded-full bg-[#f1f7f5] px-2.5 py-1 text-[10px] font-semibold text-[#54776f]">{t}</span>)}
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-[#f1f7f5] p-3 text-[11px] leading-5 text-[#54776f]">
          <Icon name="phone" size={15} className="mt-0.5 shrink-0 text-[#2d7471]"/>
          <span>Pendaftaran konsultasi dilakukan melalui call center atau datang langsung ke fasilitas.</span>
        </div>
        {pro.chatAvailable === false ? (
          <span className="mt-4 inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#eef3f2] px-4 py-3 text-xs font-extrabold text-[#8aa09c]" data-testid={`pro-trial-unavailable-${pro.id}`}><Icon name="clock" size={16}/> Trial chat segera tersedia</span>
        ) : <Link
          to={chatUrl}
          data-testid={`pro-trial-chat-${pro.id}`}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2d7471] px-4 py-3 text-xs font-extrabold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#205e5b] hover:shadow-md active:translate-y-0 active:scale-[.98] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#2d7471]/20"
        >
          <Icon name="message" size={16}/> Coba Trial Chat 15 Menit <Icon name="arrow" size={14} className="transition group-hover:translate-x-0.5"/>
        </Link>}
        <p className="mt-2 text-center text-[10px] leading-4 text-[#91a6a1]">Gratis 15 menit · Bukan booking atau konsultasi resmi</p>
      </div>
    </article>
  );
}
