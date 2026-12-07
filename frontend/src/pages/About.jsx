import Section from "../components/Section";
import CtaBanner from "../components/CtaBanner";
import Reveal from "../components/Reveal";
import { values } from "../data";

const principles = [
  {
    number: "01",
    title: "Mulai dari memahami diri",
    text: "Kenali apa yang sedang kamu rasakan melalui refleksi dan panduan self care yang bisa diakses sesuai kebutuhanmu.",
    tone: "mint",
    mark: "✳",
  },
  {
    number: "02",
    title: "Temukan ruang untuk bercerita",
    text: "Terhubung dengan komunitas peer support untuk berbagi cerita dalam ruang yang dirancang agar terasa lebih nyaman.",
    tone: "lilac",
    mark: "♡",
  },
  {
    number: "03",
    title: "Jangkau dukungan profesional",
    text: "Kenali pilihan psikolog dan konselor mitra sebagai salah satu langkah ketika kamu membutuhkan dukungan lebih terarah.",
    tone: "rose",
    mark: "＋",
  },
];

export default function About() {
  return (
    <main className="serasa-about-page">
      <section className="about-intro">
        <div className="about-intro-orb about-intro-orb-one" aria-hidden="true" />
        <div className="about-intro-orb about-intro-orb-two" aria-hidden="true" />
        <div className="about-intro-inner">
          <Reveal>
            <span className="about-eyebrow"><i /> SERASA WELLBEING SPACE</span>
            <p className="about-overline">TENTANG SERASA</p>
            <h1>Ruang untuk didengar,<br /><em>dipahami, dan bertumbuh.</em></h1>
            <p className="about-lead">
              Serasa hadir untuk membantu setiap individu menemukan ruang yang nyaman
              untuk memahami diri, berbagi cerita, dan mengenali dukungan yang tersedia.
            </p>
            <a className="about-scroll-link" href="#cerita-serasa">
              Kenali Serasa <span aria-hidden="true">↓</span>
            </a>
          </Reveal>
          <Reveal delay={130} className="about-intro-aside">
            <div className="about-aside-card">
              <span className="about-aside-symbol" aria-hidden="true">✦</span>
              <p className="about-aside-label">SEBUAH RUANG YANG BERTUMBUH BERSAMAMU</p>
              <p className="about-aside-copy">Tidak harus punya semua jawaban hari ini. Kamu bisa memulai dari satu langkah kecil.</p>
              <div className="about-aside-line"><span /></div>
              <span className="about-aside-foot">Pelan-pelan, dengan caramu.</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="about-story" id="cerita-serasa">
        <div className="about-story-grid">
          <Reveal>
            <span className="about-section-label">01 / CERITA KAMI</span>
            <h2>Setiap orang berhak punya ruang untuk <em>merasa dimengerti.</em></h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="about-story-copy">
              <p>
                Kami percaya perjalanan menjaga kesejahteraan mental tidak selalu mudah
                dan setiap orang memiliki kebutuhan yang berbeda. Terkadang, langkah
                pertama hanyalah mengenali perasaan sendiri atau menemukan tempat untuk bercerita.
              </p>
              <p>
                Karena itu, Serasa menghubungkan pengalaman self care, peer support,
                dan informasi mengenai dukungan profesional dalam satu ruang digital
                yang lebih mudah dijelajahi.
              </p>
              <span className="about-signature">Satu langkah kecil tetap berarti.</span>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="about-values-section">
        <div className="about-section-shell">
          <Reveal className="about-centered-heading">
            <span className="about-section-label">02 / NILAI YANG KAMI JAGA</span>
            <h2>Berangkat dari hal-hal<br /><em>yang paling berarti.</em></h2>
            <p>Prinsip yang menjadi dasar Serasa dalam menghadirkan ruang dukungan yang lebih manusiawi.</p>
          </Reveal>
          <div className="about-values-grid">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 100}>
                <article className={`about-value-card about-value-${index + 1}`}>
                  <span className="about-value-index">0{index + 1}</span>
                  <span className="about-value-icon" aria-hidden="true">
                    {index === 0 ? "♡" : index === 1 ? "✳" : "✦"}
                  </span>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                  <span className="about-value-arrow" aria-hidden="true">↗</span>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="about-journey">
        <div className="about-section-shell">
          <Reveal className="about-journey-heading">
            <span className="about-section-label">03 / BAGAIMANA SERASA MEMBANTU</span>
            <h2>Mulai dari mana pun<br /><em>kamu merasa siap.</em></h2>
            <p>Jelajahi pilihan dukungan yang tersedia dan tentukan langkah yang terasa sesuai untukmu.</p>
          </Reveal>
          <div className="about-principles">
            {principles.map((item, index) => (
              <Reveal key={item.number} delay={index * 110}>
                <article className={`about-principle-card tone-${item.tone}`}>
                  <div className="about-principle-top">
                    <span>{item.number}</span>
                    <i aria-hidden="true">{item.mark}</i>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <div className="about-principle-track"><span /></div>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="about-note">Serasa bukan layanan diagnosis atau pengganti bantuan darurat. Informasi dan fitur di dalamnya ditujukan untuk membantu kamu mengenali pilihan dukungan yang tersedia.</p>
        </div>
      </section>

      <CtaBanner />
    </main>
  );
}
