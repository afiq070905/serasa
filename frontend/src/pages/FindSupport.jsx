import { useMemo, useState } from "react";
import Section from "../components/Section";
import ProfessionalCard from "../components/ProfessionalCard";
import CtaBanner from "../components/CtaBanner";
import useCatalog from "../services/catalog";

const roles = ["Semua", "Counselor", "Psychiatrist", "Psychologist"];

export default function FindSupport() {
  const [role, setRole] = useState("Semua");
  const [query, setQuery] = useState("");
  const { professionals, ready } = useCatalog();

  const results = useMemo(() => professionals.filter((p) =>
    (role === "Semua" || p.role === role) &&
    (p.name + p.topics.join(" ")).toLowerCase().includes(query.toLowerCase())
  ), [professionals, role, query]);

  return (
    <>
      <Section title="Cari Dukungan" subtitle="Pilih profesional berdasarkan peran atau topik yang ingin kamu bicarakan.">
        <div className="mb-8 flex flex-col items-center gap-4">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama atau topik, mis. Anxiety"
            aria-label="Cari profesional" className="w-full max-w-md rounded-full border border-neutral-300 px-5 py-3 text-sm outline-none focus:border-brand-700" />
          <div className="flex flex-wrap justify-center gap-2">
            {roles.map((r) => (
              <button key={r} onClick={() => setRole(r)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium ${role === r ? "bg-brand-900 text-white" : "bg-brand-50"}`}>{r}</button>
            ))}
          </div>
        </div>

        {!ready ? (
          <p className="text-center text-sm text-[#78918c]">Memuat daftar profesional...</p>
        ) : results.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{results.map((p) => <ProfessionalCard key={p.id} pro={p} />)}</div>
        ) : (
          <p className="text-center text-sm">Belum ada profesional yang cocok. Coba kata kunci atau peran lain.</p>
        )}
      </Section>
      <CtaBanner />
    </>
  );
}
