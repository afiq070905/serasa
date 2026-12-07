import Button from "./Button";
import Photo from "./Photo";

function Sparkle({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.8 14.1 9.9 21.2 12l-7.1 2.1L12 21.2l-2.1-7.1L2.8 12l7.1-2.1L12 2.8Z" fill="currentColor" />
    </svg>
  );
}

export default function Hero() {
  return (
    <>
      <section className="serasa-hero relative isolate overflow-hidden">
        <div className="serasa-hero-orb serasa-hero-orb-one" aria-hidden="true" />
        <div className="serasa-hero-orb serasa-hero-orb-two" aria-hidden="true" />
        <div className="serasa-hero-inner mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-[.92fr_1.08fr] md:py-20 lg:gap-16">
          <div className="serasa-hero-copy relative z-10">
            <div className="serasa-eyebrow"><span className="serasa-eyebrow-dot" /> Ruang aman untuk bertumbuh</div>
            <h1>Temukan dukungan yang <span>sesuai untukmu.</span></h1>
            <p className="serasa-hero-description">
              Kenali perasaanmu, pahami kebutuhanmu, dan temukan dukungan yang bisa menemanimu — satu langkah kecil pada satu waktu.
            </p>
            <div className="serasa-hero-actions">
              <Button to="/mulai" variant="dark" className="serasa-primary-cta">
                Mulai Perjalananmu <span aria-hidden="true">↗</span>
              </Button>
              <a className="serasa-text-link" href="#cari-dukungan">Jelajahi dukungan <span aria-hidden="true">↓</span></a>
            </div>
            <div className="serasa-hero-note">
              <span className="serasa-note-icon"><Sparkle /></span>
              <span>Mulai dari mana pun kamu berada. Tidak perlu terburu-buru.</span>
            </div>
          </div>

          <div className="serasa-hero-visual relative">
            <div className="serasa-hero-image-frame">
              <Photo src="/images/hero.jpg" alt="Dua orang berbincang dalam suasana yang hangat dan suportif" className="serasa-hero-image" fallback={<div className="serasa-hero-image-fallback" />} />
              <div className="serasa-image-wash" aria-hidden="true" />
            </div>
            <div className="serasa-floating-card serasa-floating-card-top">
              <span className="serasa-floating-icon">♡</span>
              <span><strong>Kamu tidak sendiri</strong><small>Ada ruang untuk didengar</small></span>
            </div>
            <div className="serasa-floating-card serasa-floating-card-bottom">
              <span className="serasa-floating-check">✓</span>
              <span><strong>Mulai dengan langkah kecil</strong><small>Temukan cara yang terasa tepat</small></span>
            </div>
            <div className="serasa-visual-sparkle sparkle-a"><Sparkle /></div>
            <div className="serasa-visual-sparkle sparkle-b"><Sparkle /></div>
          </div>
        </div>
        <div className="serasa-hero-bottom-wave" aria-hidden="true" />
      </section>

      <div className="serasa-quick-start-wrap mx-auto max-w-6xl px-6">
        <div className="serasa-quick-start">
          <div className="serasa-quick-start-mark"><Sparkle /></div>
          <div className="serasa-quick-start-copy">
            <span className="serasa-kicker">LANGKAH PERTAMA</span>
            <h2>Bingung harus mulai dari mana?</h2>
            <p>Yuk, kenali pilihan dukungan yang tersedia dan temukan yang paling sesuai dengan kebutuhanmu.</p>
          </div>
          <Button to="/mulai" variant="dark" className="serasa-quick-start-button">Mulai Sekarang <span aria-hidden="true">→</span></Button>
        </div>
      </div>
    </>
  );
}
