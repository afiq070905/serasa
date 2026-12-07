export const moods = [
  { key: "buruk", label: "Buruk", emoji: "😫" },
  { key: "lelah", label: "Lelah", emoji: "😔" },
  { key: "biasa", label: "Biasa saja", emoji: "😐" },
  { key: "baik", label: "Baik", emoji: "🙂" },
  { key: "bahagia", label: "Bahagia", emoji: "😆" },
];

export default function MoodPicker({ value, onChange }) {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {moods.map((m) => (
        <button key={m.key} type="button" data-testid={`mood-pick-${m.key}`} aria-pressed={value === m.key} onClick={() => onChange(m.key)}
          className={`flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-2xl text-xs font-semibold transition duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-95 ${
            value === m.key ? "bg-white shadow-lg ring-2 ring-brand-900" : "bg-white/60"
          }`}>
          <span className="text-4xl" aria-hidden="true">{m.emoji}</span>
          {m.label}
        </button>
      ))}
    </div>
  );
}