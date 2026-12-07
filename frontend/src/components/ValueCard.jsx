const icons = { lock: "🔒", shield: "🛡️", heart: "♡" };

export default function ValueCard({ item }) {
  return (
    <article className={`h-full rounded-lg p-5 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${item.color}`}>
      <span className="grid h-9 w-9 place-items-center rounded-md bg-white text-base text-brand-900" aria-hidden="true">{icons[item.icon]}</span>
      <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
      <p className="mt-1 text-[11px] leading-relaxed">{item.text}</p>
    </article>
  );
}
