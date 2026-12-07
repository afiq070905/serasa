import Icon from "../../components/Icon";

export const LEVEL_TONE = ["is-ok", "is-mild", "is-moderate", "is-severe"];

export const fmtDateTime = (d) =>
  new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function CrisisCard({ compact = false }) {
  return (
    <aside className={`mt-crisis ${compact ? "is-compact" : ""}`} data-testid="crisis-card" role="note">
      <span className="mt-crisis-icon"><Icon name="phone" size={20} /></span>
      <div>
        <strong>{compact ? "Butuh bantuan segera?" : "Keselamatanmu adalah yang utama."}</strong>
        <p>{compact
          ? "Jika kamu memiliki pikiran untuk menyakiti diri sendiri, hubungi layanan darurat sekarang."
          : "Kamu tidak sendirian. Jika muncul pikiran untuk menyakiti diri atau mengakhiri hidup, segera hubungi layanan berikut atau datang ke IGD rumah sakit terdekat."}</p>
        <div className="mt-crisis-actions">
          <a href="tel:119" data-testid="crisis-call-119"><Icon name="phone" size={14} /> 119 ext. 8 (SEJIWA Kemenkes)</a>
          <a href="tel:112" data-testid="crisis-call-112"><Icon name="phone" size={14} /> 112 Gawat Darurat</a>
        </div>
      </div>
    </aside>
  );
}
