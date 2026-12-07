import Button from "./Button";

export default function CtaBanner() {
  return (
    <section className="serasa-final-cta mx-auto max-w-6xl px-6 pb-20">
      <div className="serasa-final-cta-inner">
        <span className="serasa-final-cta-orb orb-left" aria-hidden="true" />
        <span className="serasa-final-cta-orb orb-right" aria-hidden="true" />
        <span className="serasa-kicker">KAMU LAYAK DIDENGAR</span>
        <h2>Kamu berhak mendapatkan dukungan yang kamu butuhkan.</h2>
        <p>Mulai dari satu langkah kecil. Serasa siap menemanimu menemukan ruang yang tepat.</p>
        <Button to="/mulai" variant="black" className="serasa-final-cta-button">Mulai Perjalananmu <span aria-hidden="true">↗</span></Button>
      </div>
    </section>
  );
}
