export default function TabBar({ tabs, value, onChange }) {
  return (
    <div role="tablist" className="flex gap-6 px-6">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={value === t} onClick={() => onChange(t)}
          className={`-mb-px border-b-2 px-2 pb-2 pt-3 text-sm transition-colors ${
            value === t ? "border-neutral-900 font-bold text-neutral-900" : "border-transparent text-neutral-400 hover:text-neutral-700"
          }`}>
          {t}
        </button>
      ))}
    </div>
  );
}