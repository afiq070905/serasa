import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import ProfessionalCard from "../../components/ProfessionalCard";
import { api } from "../../services/api";
import { CrisisCard, LEVEL_TONE, fmtDateTime } from "./shared";

const SELF_CARE = {
  sleep: { to: "/self-care/suara-relaksasi", icon: "moon", title: "Suara hujan untuk tidur", desc: "Putar campuran Tidur Nyenyak dengan timer otomatis." },
  stress: { to: "/self-care/suara-relaksasi", icon: "headphones", title: "Suara relaksasi", desc: "Redakan tegang dengan ombak atau hutan." },
  anxiety: { to: "/self-care/suara-relaksasi", icon: "wave", title: "Redakan cemas", desc: "Dengarkan ombak sambil bernapas perlahan." },
  depression: { to: "/self-care/journaling", icon: "book", title: "Tulis jurnal", desc: "Tuangkan perasaanmu tanpa dihakimi." },
  general: { to: "/self-care/mood-tracker", icon: "heart", title: "Pantau mood harian", desc: "Lihat pola perasaanmu dari hari ke hari." },
};

function ScoreRing({ score, max, level }) {
  const pct = Math.round((score / max) * 100);
  return (
    <div className={`mt-ring ${LEVEL_TONE[level]}`} style={{ "--pct": pct }} data-testid="result-score">
      <div><strong>{score}</strong><small>dari {max}</small></div>
    </div>
  );
}

export default function TestResult() {
  const { id } = useParams();
  const { state } = useLocation();
  const [result, setResult] = useState(state?.result && String(state.result.id) === id ? state.result : null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!result) api(`/assessments/${id}`).then(setResult).catch((e) => setError(e.message));
  }, [id, result]);

  if (error) return <div className="mt-page"><p className="mt-error" role="alert">{error}</p><Link to="/tes-mental" className="dash-text-link">Kembali ke daftar tes</Link></div>;
  if (!result) return <div className="mt-page"><div className="mt-skeleton h-96" /></div>;

  const rec = result.recommendation;
  const care = SELF_CARE[rec.domain];
  const urgent = result.riskFlag || result.level === 3;

  return (
    <div className="mt-page" data-testid="test-result-page">
      <div className="mt-quiz-top">
        <Link to="/tes-mental" className="pro-chat-back-link" data-testid="result-back"><Icon name="back" size={16} /> Semua tes</Link>
        <span className="mt-chip"><Icon name="calendar" size={14} /> {fmtDateTime(result.createdAt)}</span>
      </div>

      {result.riskFlag && <CrisisCard />}

      <section className={`mt-result-hero animate-fade-up ${LEVEL_TONE[result.level]}`}>
        <ScoreRing score={result.score} max={result.maxScore} level={result.level} />
        <div className="min-w-0 flex-1">
          <span className="dash-kicker">HASIL {result.testName.toUpperCase()}</span>
          <h1 data-testid="result-label">{result.label}</h1>
          <p>{rec.summary}</p>
          <small className="mt-result-instrument">{result.instrument}</small>
        </div>
      </section>

      <div className="mt-result-grid">
        <section className="mt-panel animate-fade-up" style={{ animationDelay: "80ms" }}>
          <h2><Icon name="sparkles" size={18} /> Langkah yang bisa kamu ambil</h2>
          <ul className="mt-advice">{rec.advice.map((a, i) => <li key={a}><span>{i + 1}</span>{a}</li>)}</ul>
        </section>
        <section className="mt-panel mt-panel-specialist animate-fade-up" style={{ animationDelay: "140ms" }} data-testid="result-specialist">
          <h2><Icon name="shield" size={18} /> Spesialis yang disarankan</h2>
          <p className="mt-specialist-name">{rec.recommendedSpecialist}</p>
          <p className="mt-panel-text">Berdasarkan tingkat {result.label.toLowerCase()} pada topik {rec.topic.toLowerCase()}. {urgent ? "Psikiater dapat melakukan evaluasi medis dan memberikan terapi obat bila diperlukan." : "Psikolog dan konselor membantu kamu memahami pemicu dan strategi menghadapinya."}</p>
          {care && <Link to={care.to} className="mt-care-link" data-testid="result-selfcare-link"><Icon name={care.icon} size={18} /><span><strong>{care.title}</strong><small>{care.desc}</small></span><Icon name="arrow" size={15} /></Link>}
        </section>
      </div>

      <section>
        <div className="mt-section-head">
          <div><span className="dash-kicker">REKOMENDASI PROFESIONAL</span><h2>Profesional yang sesuai untukmu</h2><p>Dipilih berdasarkan spesialis dan topik keahlian yang cocok dengan hasil tesmu. Mulai trial chat gratis 15 menit untuk berkenalan.</p></div>
        </div>
        <div className="mt-pro-grid" data-testid="result-professionals">
          {rec.professionals.map((p, i) => <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 70}ms` }}><ProfessionalCard pro={p} assessmentId={result.id} highlight={i === 0} /></div>)}
        </div>
        {!rec.professionals.length && <p className="mt-disclaimer">Belum ada profesional yang cocok. Lihat semua layanan di <Link to="/professional-help" className="underline">Professional Help</Link>.</p>}
      </section>

      <div className="mt-result-footer">
        <Link to={`/tes-mental/${result.testKey}`} className="mt-btn-ghost" data-testid="result-retake"><Icon name="restore" size={16} /> Ulangi tes</Link>
        <Link to="/professional-help" className="mt-btn-primary" data-testid="result-all-pros">Lihat semua fasilitas <Icon name="arrow" size={16} /></Link>
      </div>
      <p className="mt-disclaimer"><Icon name="info" size={15} /> Hasil ini adalah skrining awal dan <strong>bukan diagnosis</strong>. Konsultasikan dengan tenaga profesional untuk penilaian menyeluruh.</p>
    </div>
  );
}
