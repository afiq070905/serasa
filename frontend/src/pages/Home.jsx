import Hero from "../components/Hero";
import Section from "../components/Section";
import SupportTabs from "../components/SupportTabs";
import ProfessionalCard from "../components/ProfessionalCard";
import ValueCard from "../components/ValueCard";
import Faq from "../components/Faq";
import ContactCards from "../components/ContactCards";
import CtaBanner from "../components/CtaBanner";
import Photo from "../components/Photo";
import Reveal from "../components/Reveal";
import { values, stories } from "../data";
import useCatalog from "../services/catalog";

export default function Home() {
  const { professionals, ready } = useCatalog();
  return (
    <div className="serasa-landing">
      <Hero />

      <section className="serasa-partner-section" aria-label="Informasi mitra kesehatan">
        <div className="serasa-partner-strip">
          <div className="serasa-partner-intro">
            <span className="serasa-kicker">BERSAMA MENUJU LEBIH BAIK</span>
            <h2>Terhubung dengan mitra<br />kesehatan mental terpercaya</h2>
          </div>
          <div className="serasa-partner-divider" aria-hidden="true" />
          <div className="serasa-partner-feature">
            <div className="serasa-partner-logo-card">
              <span className="serasa-partner-logo-glow" aria-hidden="true" />
              <Photo src="/images/kemenkes.png" alt="Kementerian Kesehatan" className="serasa-partner-logo" fallback={<span className="serasa-partner-fallback">✚ Kemenkes</span>} />
              <span className="serasa-partner-spark" aria-hidden="true">✦</span>
            </div>
            <div className="serasa-partner-copy">
              <span className="serasa-partner-caption">SUMBER INFORMASI KESEHATAN</span>
              <p>Informasi dan edukasi<br />kesehatan</p>
            </div>
          </div>
          <div className="serasa-partner-note"><span aria-hidden="true">✦</span><p>Dukungan dimulai dari<br /><strong>memahami diri</strong></p></div>
        </div>
      </section>

      <Section id="cari-dukungan" title="Dukungan apa yang kamu butuhkan?" subtitle="Setiap perjalanan berbeda. Temukan ruang yang paling nyaman untuk memulai langkahmu."><SupportTabs /></Section>

      <Section title="Kenali profesional yang siap membantumu" subtitle="Temukan pendamping profesional untuk membantu memahami hal yang sedang kamu hadapi.">
        <div className="serasa-professional-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ready && professionals.slice(0, 4).map((p, i) => <Reveal key={p.id} delay={i * 90}><ProfessionalCard pro={p} /></Reveal>)}
          {ready && professionals.length === 0 && <p className="col-span-full text-center text-sm text-[#78918c]">Informasi profesional belum tersedia saat ini.</p>}
        </div>
      </Section>

      <div className="serasa-values-band">
        <Section title="Ruang aman untuk merawat kesejahteraan mentalmu"
          subtitle="Serasa percaya bahwa setiap individu berhak mendapatkan ruang untuk didengar, dipahami, dan bertumbuh sesuai waktunya.">
          <div className="grid gap-6 md:grid-cols-3">
            {values.map((v, i) => <Reveal key={v.title} delay={i * 120}><ValueCard item={v} /></Reveal>)}
          </div>
        </Section>
      </div>

      <Section title="Cerita dari komunitas Serasa" subtitle="Pengalaman dalam menemukan ruang dan dukungan yang dibutuhkan.">
        <div className="serasa-stories-grid grid gap-6 md:grid-cols-3">
          {stories.map((s, i) => (
            <Reveal key={s.from} delay={i * 120}>
              <blockquote className={`serasa-story-card h-full p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl ${s.color}`}>
                <span className="serasa-quote-mark" aria-hidden="true">“</span>
                <p>{s.text.replace(/^“|”$/g, "")}</p>
                <footer><span className="serasa-story-avatar">{s.from.slice(0, 1)}</span>{s.from}</footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section title="Pertanyaan yang sering diajukan" subtitle="Beberapa hal yang mungkin ingin kamu ketahui sebelum memulai."><Faq /></Section>

      <div className="serasa-contact-band">
        <Section id="kontak" title="Punya pertanyaan? Kami siap membantu." subtitle="Jangan ragu menghubungi kami jika kamu membutuhkan informasi lebih lanjut.">
          <ContactCards />
        </Section>
      </div>
      <CtaBanner />
    </div>
  );
}
