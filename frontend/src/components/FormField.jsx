export default function FormField({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs">{label}</label>
      {children}
      {error && <p role="alert" className="animate-fade-up mt-1 text-[11px] text-red-600">{error}</p>}
    </div>
  );
}
