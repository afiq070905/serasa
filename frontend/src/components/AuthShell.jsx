import { Link } from "react-router-dom";
import Logo from "./Logo";
import Photo from "./Photo";

export default function AuthShell({ children }) {
  return (
    <main className="serasa-auth-page">
      <div className="serasa-auth-topline" aria-hidden="true" />
      <div className="serasa-auth-layout">
        <aside className="serasa-auth-aside">
          <div className="serasa-auth-glow serasa-auth-glow-one" aria-hidden="true" />
          <div className="serasa-auth-glow serasa-auth-glow-two" aria-hidden="true" />
          <div className="serasa-auth-aside-top">
            <Link to="/" className="serasa-auth-back"><span aria-hidden="true">←</span> Kembali ke website</Link>
            <Logo className="serasa-auth-logo" />
          </div>

          <div className="serasa-auth-aside-copy">
            <span className="serasa-auth-eyebrow"><i /> SERASA WELLBEING SPACE</span>
            <h2>Ruang aman untuk menjadi dirimu sendiri.</h2>
            <p>Setiap perjalanan punya waktunya. Mulai dari memahami diri, menemukan dukungan, hingga bertumbuh dengan langkah kecil.</p>
          </div>

          <div className="serasa-auth-image-wrap">
            <Photo
              src="/images/hero.jpg"
              alt="Dua orang berbincang dalam suasana yang hangat dan suportif"
              className="serasa-auth-image"
              fallback={<div className="serasa-auth-image-fallback" />}
            />
            <div className="serasa-auth-image-caption"><span>♡</span><div><strong>Kamu tidak sendiri</strong><small>Ada ruang untuk didengar.</small></div></div>
          </div>

          <div className="serasa-auth-aside-foot"><span>01</span><i /> <span>Temukan ruang yang nyaman untukmu</span></div>
        </aside>

        <section className="serasa-auth-main">
          <div className="serasa-auth-form-card">
            <div className="serasa-auth-mobile-brand"><Logo /></div>
            <div className="serasa-auth-form-content">{children}</div>
            <p className="serasa-auth-privacy"><span aria-hidden="true">♧</span> Data dan ceritamu kami jaga dengan penuh perhatian.</p>
          </div>
          <div className="serasa-auth-bottom-note">SERASA <span>·</span> A space to feel, heal, and grow.</div>
        </section>
      </div>
    </main>
  );
}
