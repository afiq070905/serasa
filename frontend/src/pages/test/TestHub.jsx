import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";
import { api } from "../../services/api";
import { CrisisCard, LEVEL_TONE, fmtDateTime } from "./shared";

const COLOR = { lilac: "bg-[#f4ebfd] text-[#7a4fa3]", brand: "bg-[#e8f3f1] text-[#2d7471]", blush: "bg-[#fdeeee] text-[#b5525a]" };

export default function TestHub() {
  const [tests, setTests] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/assessments/tests").then(setTests).catch((e) => setError(e.message));
    api("/assessments").then(setHistory).catch(() => {});
  }, []);

  return (
    <div className="mt-page" data-testid="test-hub-page">
      <section className="mt-hero animate-fade-up">
        <span className="mt-hero-orb" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <span className="mt-chip"><Icon name="clipboard" size={14} /> Cek kesehatan mental</span>
          <h1>Kenali kondisimu, lalu temukan bantuan yang tepat.</h1>
          <p>Pilih tes skrining yang sudah teruji secara klinis. Setelah hasil keluar, SERASA merekomendasikan tenaga profesional sesuai spesialisnya dan kamu bisa langsung mencoba trial chat 15 menit.</p>
          <div className="mt-hero-points">
            <span><Icon name="shield" size={15} /> Instrumen tervalidasi (WHO & klinis)</span>
            <span><Icon name="lock" size={15} /> Hasil hanya untukmu</span>
            <span><Icon name="clock" size={15} /> 2–4 menit</span>
          </div>
        </div>
      </section>

      {error && <p className="mt-error" role="alert" data-testid="test-hub-error">{error}</p>}

      <section>
        <div className="mt-section-head"><div><span className="dash-kicker">PILIH TES</span><h2>Apa yang ingin kamu cek hari ini?</h2></div></div>
        <div className="mt-test-grid">
          {!tests && !error && Array.from({ length: 5 }, (_, i) => <div key={i} className="mt-skeleton" />)}
          {tests?.map((t, i) => (
            <Link key={t.key} to={`/tes-mental/${t.key}`} className="mt-test-card animate-fade-up" style={{ animationDelay: `${i * 60}ms` }} data-testid={`test-card-${t.key}`}>
              <span className={`mt-test-icon ${COLOR[t.color]}`}><Icon name={t.domain === "sleep" ? "moon" : t.domain === "anxiety" ? "wave" : t.domain === "stress" ? "sparkles" : t.domain === "depression" ? "heart" : "clipboard"} size={22} /></span>
              <div className="min-w-0 flex-1">
                <h3>{t.name}</h3>
                <p>{t.description}</p>
                <div className="mt-test-meta"><span>{t.questionCount} pertanyaan</span><span>{t.duration}</span></div>
                <small>{t.instrument}</small>
              </div>
              <span className="mt-test-go"><Icon name="arrow" size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      {history.length > 0 && (
        <section>
          <div className="mt-section-head"><div><span className="dash-kicker">RIWAYAT</span><h2>Hasil tes sebelumnya</h2></div></div>
          <div className="mt-history" data-testid="test-history">
            {history.slice(0, 6).map((h) => (
              <Link key={h.id} to={`/tes-mental/hasil/${h.id}`} className="mt-history-row" data-testid={`test-history-${h.id}`}>
                <span className={`mt-level-dot ${LEVEL_TONE[h.level]}`} />
                <div className="min-w-0 flex-1"><strong>{h.testName}</strong><small>{fmtDateTime(h.createdAt)}</small></div>
                <span className={`mt-level-pill ${LEVEL_TONE[h.level]}`}>{h.label}</span>
                <Icon name="arrow" size={15} className="text-[#7da49a]" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <p className="mt-disclaimer"><Icon name="info" size={15} /> Tes ini adalah alat skrining awal, <strong>bukan diagnosis</strong>. Diagnosis hanya dapat ditegakkan oleh psikolog klinis atau psikiater.</p>
      <CrisisCard compact />
    </div>
  );
}
