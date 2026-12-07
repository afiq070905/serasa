import { useEffect, useState } from "react";
import { useNavigate, useOutletContext, Link } from "react-router-dom";
import MoodPicker, { moods } from "../components/MoodPicker";
import RecentCard from "../components/RecentCard";
import SupportCard from "../components/SupportCard";
import AnswersPanel from "../components/AnswersPanel";
import Icon from "../components/Icon";
import { FEATURES, RECENT_KEY } from "../components/VisitTracker";
import { api } from "../services/api";
import { loadJSON, saveJSON } from "../services/storage";
import { localDateKey, timeAgo } from "../utils/date";

const dateLabel = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

function useTodayMood() {
  const [mood, setMood] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/moods").then((list) => setMood(list.find((e) => e.date === localDateKey())?.mood || null)).catch((e) => setError(e.message));
  }, []);
  const save = (key) => {
    const prev = mood;
    setMood(key);
    setError("");
    const req = key ? api(`/moods/${localDateKey()}`, { method: "PUT", body: { mood: key } }) : Promise.resolve();
    req.catch((e) => { setMood(prev); setError(e.message); });
  };
  return { mood, save, error };
}

function useAnswers() {
  const [answers, setAnswers] = useState(() => loadJSON("serasa:answers", null));
  useEffect(() => {
    api("/onboarding").then((a) => { setAnswers(a); saveJSON("serasa:answers", a); }).catch(() => {});
  }, []);
  return answers;
}

function FeatureHighlights({ lastTest }) {
  return (
    <div className="dash-feature-grid">
      <Link to="/tes-mental" className="dash-feature-card is-test" data-testid="dash-test-card">
        <span className="dash-feature-icon"><Icon name="clipboard" size={22} /></span>
        <div><span className="dash-feature-tag">Cek kesehatan mental</span><h3>Kenali kondisimu dalam 3 menit</h3><p>{lastTest ? `Hasil terakhir: ${lastTest.testName} · ${lastTest.label}` : "Tes skrining tervalidasi + rekomendasi profesional sesuai spesialis."}</p></div>
        <span className="dash-feature-go"><Icon name="arrow" size={16} /></span>
      </Link>
      <Link to="/self-care/suara-relaksasi" className="dash-feature-card is-sound" data-testid="dash-sound-card">
        <span className="dash-feature-icon"><Icon name="headphones" size={22} /></span>
        <div><span className="dash-feature-tag">Suara relaksasi</span><h3>Hujan, ombak, & hutan</h3><p>Campur suara alam, pasang timer tidur, dan biarkan pikiranmu beristirahat.</p></div>
        <span className="dash-feature-go"><Icon name="arrow" size={16} /></span>
        <span className="dash-feature-rain" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>
      </Link>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useOutletContext();
  const navigate = useNavigate();
  const { mood, save, error } = useTodayMood();
  const answers = useAnswers();
  const [lastTest, setLastTest] = useState(null);
  const todayMood = moods.find((m) => m.key === mood) || null;
  const recentMap = loadJSON(RECENT_KEY, {});
  const recent = FEATURES.filter((f) => recentMap[f.prefix]).sort((a, b) => recentMap[b.prefix] - recentMap[a.prefix]).slice(0, 2);
  const recentCards = recent.length ? recent : FEATURES.slice(0, 2);

  useEffect(() => { api("/assessments").then((l) => setLastTest(l[0] || null)).catch(() => {}); }, []);

  return (
    <div className="serasa-dashboard-page" data-testid="dashboard-page">
      <section className="dash-welcome-wrap">
        <div className="dash-welcome-orb dash-orb-one" />
        <div className="dash-welcome-orb dash-orb-two" />
        <div className="dash-welcome-content">
          <div className="dash-welcome-copy">
            <span className="dash-eyebrow"><span className="dash-eyebrow-dot" /> RUANG AMAN UNTUK DIRIMU</span>
            <span className="dash-welcome-chip"><Icon name="sparkles" size={13}/> Personal wellbeing space</span>
            <p className="dash-date"><Icon name="calendar" size={14} /> {dateLabel}</p>
            <h1 data-testid="dashboard-greeting">Halo, {user.name || "Teman"} <span aria-hidden="true">✦</span></h1>
            <p className="dash-welcome-subtitle">Senang melihatmu kembali. Tidak apa-apa berjalan pelan, yang penting kamu tetap memberi ruang untuk dirimu sendiri.</p>
          </div>
          <div className="dash-welcome-art" aria-hidden="true">
            <div className="dash-art-glow" />
            <div className="dash-art-card"><span>✿</span><strong>Take a breath.</strong><small>You deserve a gentle day.</small><i>Tarik napas · Lepaskan perlahan</i></div>
            <div className="dash-art-float dash-art-float-top"><Icon name="heart" size={15}/><span>Be kind to yourself</span></div>
            <div className="dash-art-float dash-art-float-bottom"><span className="dash-art-live-dot"/> Your safe space</div>
            <span className="dash-art-spark spark-a">✦</span><span className="dash-art-spark spark-b">✧</span>
          </div>
        </div>
        <div className="dash-welcome-bottom"><span><Icon name="heart" size={15}/> Satu langkah kecil tetap berarti.</span><span className="dash-secure-note"><Icon name="lock" size={13}/> Ruang pribadimu</span></div>
      </section>

      <section className="dash-section dash-mood-section">
        <div className="dash-section-heading">
          <div><span className="dash-kicker">CHECK-IN HARIAN</span><h2>Bagaimana perasaanmu hari ini?</h2><p>Kenali perasaanmu tanpa perlu menghakimi diri sendiri.</p></div>
          <Link to="/self-care/mood-tracker" className="dash-text-link">Lihat Mood Tracker <Icon name="arrow" size={16}/></Link>
        </div>
        <div className="dash-mood-card">
          <div className="dash-mood-card-top"><span className="dash-mood-icon"><Icon name="heart" size={19}/></span><div><strong>Luangkan waktu sejenak</strong><small>Pilih yang paling menggambarkan perasaanmu sekarang.</small></div></div>
          {todayMood && <div className="dash-mood-saved animate-fade-up" data-testid="dashboard-mood-saved"><span className="text-2xl" aria-hidden="true">{todayMood.emoji}</span><div><strong>Mood hari ini sudah tercatat</strong><small>{todayMood.label}. Terima kasih sudah melakukan check-in.</small></div><button onClick={() => navigate("/self-care/mood-tracker")} type="button">Lihat</button></div>}
          {error && <p className="mt-error" role="alert">{error}</p>}
          <MoodPicker value={todayMood?.key} onChange={save}/>
          {(todayMood?.key === "buruk" || todayMood?.key === "lelah") && <p className="dash-mood-nudge animate-fade-up" data-testid="dashboard-mood-nudge"><Icon name="heart" size={15}/> Hari yang berat, ya. Mau coba <Link to="/self-care/suara-relaksasi">dengar suara hujan</Link> atau <Link to="/tes-mental">cek kondisimu</Link>?</p>}
          <div className="dash-mood-footer"><span>Semua perasaan valid. Kamu tidak harus selalu merasa baik.</span><button onClick={() => navigate("/self-care/mood-tracker")}>Buka analitik <Icon name="arrow" size={14}/></button></div>
        </div>
      </section>

      <section className="dash-section">
        <div className="dash-section-heading"><div><span className="dash-kicker">BARU DI SERASA</span><h2>Kenali dirimu, tenangkan pikiranmu</h2><p>Dua cara baru untuk memahami kondisimu dan beristirahat sejenak.</p></div></div>
        <FeatureHighlights lastTest={lastTest} />
      </section>

      <section className="dash-section dash-recent-section">
        <div className="dash-section-heading"><div><span className="dash-kicker">LANJUTKAN PERJALANANMU</span><h2>Ruang yang terakhir kamu kunjungi</h2><p>Kamu bisa melanjutkan kapan pun kamu siap.</p></div></div>
        <div className="dash-recent-grid">
          {recentCards.map((f) => <RecentCard key={f.prefix} title={f.title} time={recentMap[f.prefix] ? `Dibuka ${timeAgo(recentMap[f.prefix])}` : "Belum pernah dibuka"} tone={f.tone} to={f.prefix} />)}
        </div>
      </section>

      <section className="dash-section dash-explore-section">
        <div className="dash-section-heading"><div><span className="dash-kicker">TEMUKAN DUKUNGAN</span><h2>Ada beberapa cara untuk merawat dirimu</h2><p>Pilih ruang yang paling sesuai dengan kebutuhanmu saat ini.</p></div></div>
        <div className="dash-support-grid">
          <SupportCard title="Peer Support" color="bg-lilac" image="/images/peer-support.jpg" to="/peer-support" desc="Tempat untuk berbagi cerita, didengarkan, dan terhubung dengan orang lain yang mungkin sedang melalui hal serupa." />
          <SupportCard title="Self Care" color="bg-blush" image="/images/self-care.jpg" to="/self-care" desc="Ruang untuk membantu kamu lebih memahami diri dan mengelola perasaan lewat mood tracker, journaling, dan suara relaksasi." />
          <SupportCard title="Professional Help" color="bg-brand-700 text-white" image="/images/professional-help.jpg" to="/professional-help" desc="Temukan bantuan profesional dari tenaga kesehatan mental dan layanan terpercaya yang sesuai dengan kebutuhanmu." />
        </div>
      </section>

      <section className="dash-section dash-answers-section">
        <div className="dash-section-heading"><div><span className="dash-kicker">TENTANG DIRIMU</span><h2>Jawaban onboarding kamu</h2><p>Informasi yang pernah kamu bagikan untuk membantu pengalamanmu lebih relevan.</p></div><button className="dash-text-link" onClick={() => navigate("/mulai")}>Perbarui jawaban <Icon name="arrow" size={16}/></button></div>
        <div className="dash-answers-card"><AnswersPanel answers={answers} onEdit={() => navigate("/mulai")} /></div>
      </section>
    </div>
  );
}
