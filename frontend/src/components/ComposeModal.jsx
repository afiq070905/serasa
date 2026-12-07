import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function ComposeModal({ open, onClose, onSubmit }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    ref.current?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const submit = async (status = "published") => {
    if (!text.trim() || busy) return;
    setBusy(true); setError("");
    try { await onSubmit(text.trim(), status); setText(""); onClose(); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="compose-title" onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl animate-fade-up rounded-2xl bg-[#faf5ff] p-6 text-neutral-900">
        <div className="flex items-center justify-between">
          <h2 id="compose-title" className="text-xl font-bold">Ceritakan apa yang kamu rasakan</h2>
          <button onClick={onClose} aria-label="Tutup"><Icon name="close" /></button>
        </div>

        <p className="mt-4 flex items-center gap-2 rounded-lg bg-neutral-200 px-3 py-2 text-sm">
          <Icon name="lock" size={18} /> Postinganmu akan ditampilkan secara anonim untuk menjaga privasi.
        </p>

        <div className="relative mt-4">
          <textarea ref={ref} value={text} maxLength={500} onChange={(e) => setText(e.target.value)}
            placeholder="Tulis ceritamu di sini..." aria-label="Ceritamu" data-testid="peer-compose-text"
            className="h-52 w-full resize-none rounded-lg border border-neutral-800 bg-transparent p-3 text-sm outline-none focus:ring-2 focus:ring-purple-500" />
          <span className="absolute bottom-3 right-4 text-xs text-neutral-400">{text.length}/500</span>
        </div>

        <p className="mt-2 text-[11px] text-neutral-500">Tambahkan #tag (contoh: #Burnout) agar ceritamu mudah ditemukan.</p>
        {error && <p className="mt-2 text-xs text-red-600" role="alert">{error}</p>}
        <button onClick={() => submit("draft")} disabled={!text.trim() || busy} className="mt-4 w-full rounded-full border border-neutral-900 py-3 text-sm font-semibold transition hover:bg-white disabled:opacity-40" data-testid="peer-compose-draft">Simpan sebagai draft</button>
        <button onClick={() => submit()} disabled={!text.trim() || busy} data-testid="peer-compose-submit"
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-neutral-900 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">
          <Icon name="share" size={18} /> Unggah
        </button>
      </div>
    </div>
  );
}