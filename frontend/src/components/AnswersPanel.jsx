import Button from "./Button";
import Icon from "./Icon";

export default function AnswersPanel({ answers, onEdit }) {
  const items = [
    { q: "Berapa Umur Kamu?", a: answers?.age ? `${answers.age} tahun` : "-" },
    { q: "Jenis Kelamin", a: answers?.gender || "-" },
    { q: "Status kamu saat ini sebagai?", a: answers?.status || "-" },
    { q: "Dukungan yang kamu butuhkan?", a: answers?.feelings?.length ? answers.feelings.join(", ") : "Edit Jawaban" },
  ];

  return (
    <div>
      <div className="grid gap-6 rounded-2xl bg-brand-50 p-8 md:grid-cols-3">
        {items.map((it) => (
          <div key={it.q} className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px]">{it.q}</p>
              <p className="mt-1 font-semibold">{it.a}</p>
            </div>
            <button onClick={onEdit} aria-label={`Ubah: ${it.q}`} className="transition hover:scale-110"><Icon name="pencil" /></button>
          </div>
        ))}
      </div>
      <div className="mt-8 text-center">
        <Button onClick={onEdit} className="w-full max-w-xs">Mulai dari Awal</Button>
      </div>
    </div>
  );
}