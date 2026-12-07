export default function OptionPill({ selected, onClick, children }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick}
      className={`rounded-full px-5 py-2 text-xs font-semibold transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
        selected ? "bg-brand-900 text-white" : "bg-white text-brand-900 hover:bg-brand-50 hover:ring-1 hover:ring-brand-700"}`}>
      {children}
    </button>
  );
}
