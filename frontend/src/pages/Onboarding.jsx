import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import OptionPill from "../components/OptionPill";
import StepProgress from "../components/StepProgress";
import Photo from "../components/Photo";
import { isLoggedIn, saveOnboarding } from "../services/auth";

const genders = ["Perempuan", "Laki-laki"];
const statuses = ["Mahasiswa", "Pekerja", "Kuliah sambil bekerja"];
const feelings = ["Stres & kewalahan", "Sulit tidur & mudah lelah", "Overthinking", "Ingin memahami perasaan diri", "Kesepian & butuh teman", "Butuh bantuan profesional"];
const stepNames = ["Umur", "Identitas", "Aktivitas", "Perasaan"];

function Sparkle({ className = "" }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5 14.1 9.9 21.5 12l-7.4 2.1L12 21.5l-2.1-7.4L2.5 12l7.4-2.1L12 2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>;
}

export default function Onboarding() {
  const navigate = useNavigate();
  // step 0 = intro, 1 = umur, 2 = gender, 3 = status, 4 = perasaan
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ age: "", gender: "", status: "", feelings: [] });

  const set = (key, value) => setAnswers((a) => ({ ...a, [key]: value }));
  const toggleFeeling = (f) =>
    set("feelings", answers.feelings.includes(f) ? answers.feelings.filter((x) => x !== f) : [...answers.feelings, f]);

  const age = Number(answers.age);
  const canNext = [true, age >= 10 && age <= 99, !!answers.gender, !!answers.status, answers.feelings.length > 0][step];

  const loggedIn = isLoggedIn();
  const next = async () => {
    if (step < 4) return setStep(step + 1);
    if (!loggedIn) return navigate("/daftar", { state: { answers } });
    await saveOnboarding(answers);
    navigate("/dashboard");
  };
  const back = () => (step === 1 ? setStep(0) : setStep(step - 1));
  const skipStatus = () => { set("status", "Tidak menjawab"); setStep(4); };
  const changeAge = (delta) => {
    const current = Number(answers.age || 0);
    const nextAge = Math.min(99, Math.max(10, current + delta));
    set("age", String(nextAge));
  };

  if (step === 0) {
    return (
      <section className="onboarding-intro">
        <div className="onboarding-orbit onboarding-orbit-one" />
        <div className="onboarding-orbit onboarding-orbit-two" />
        <div className="onboarding-intro-copy">
          <span className="onboarding-eyebrow"><Sparkle /> RUANG AMAN UNTUK DIRIMU</span>
          <h1>Mulai dari apa yang <em>kamu rasakan.</em></h1>
          <p>Jawaban singkat ini membantu Serasa memahami kebutuhanmu dan memberikan dukungan yang lebih sesuai. Tidak perlu terburu-buru.</p>
          <Button onClick={() => setStep(1)} className="onboarding-primary mt-8">
            Mulai Sekarang <span aria-hidden="true">→</span>
          </Button>
          <div className="onboarding-trust"><span>♡</span> Ceritamu adalah milikmu. Isi dengan nyaman.</div>
        </div>
        <div className="onboarding-intro-visual">
          <div className="onboarding-photo-frame">
            <Photo src="/images/hero.jpg" alt="Ilustrasi suasana yang tenang" className="h-full w-full object-cover" fallback={<div className="onboarding-photo-fallback"><Sparkle /><span>Ruang untuk bertumbuh</span></div>} />
          </div>
          <div className="onboarding-floating-note"><span>✦</span><div><strong>Pelan-pelan saja</strong><small>Setiap langkah kecil berarti.</small></div></div>
        </div>
      </section>
    );
  }

  return (
    <section className="onboarding-stage">
      <div className="onboarding-decoration onboarding-decoration-a" />
      <div className="onboarding-decoration onboarding-decoration-b" />
      <div key={step} className="onboarding-content animate-fade-up">
        <div className="onboarding-topline">
          <StepProgress filled={step - 1} onBack={back} />
          <span className="onboarding-step-count">LANGKAH {step} <i>/ 4</i></span>
        </div>

        <div className="onboarding-heading">
          <span className="onboarding-kicker">{stepNames[step - 1]} · KENALI DIRIMU</span>
          {step === 1 && <><h1>Berapa umur <em>kamu?</em></h1><p>Supaya kami bisa memahami tahap kehidupanmu dengan lebih baik.</p></>}
          {step === 2 && <><h1>Bagaimana kamu <em>mengidentifikasi diri?</em></h1><p>Pilih jawaban yang paling nyaman untuk kamu bagikan.</p></>}
          {step === 3 && <><h1>Saat ini kamu sedang <em>apa?</em></h1><p>Ceritakan sedikit tentang aktivitasmu sehari-hari.</p></>}
          {step === 4 && <><h1>Apa yang sedang kamu <em>rasakan?</em></h1><p>Boleh pilih lebih dari satu. Tidak ada jawaban yang salah.</p></>}
        </div>

        {step === 1 && (
          <div className="onboarding-age-card">
            <div className="onboarding-age-label"><span className="onboarding-avatar">☺</span><span>Saya berusia</span></div>
            <div className="onboarding-age-control">
              <button type="button" onClick={() => changeAge(-1)} disabled={!answers.age || age <= 10} aria-label="Kurangi umur">−</button>
              <label className="onboarding-age-value" htmlFor="age">
                <input id="age" inputMode="numeric" type="text" maxLength={2} placeholder="00" value={answers.age}
                  onChange={(e) => set("age", e.target.value.replace(/\D/g, "").slice(0, 2))}
                  aria-describedby="age-hint" />
                <span>tahun</span>
              </label>
              <button type="button" onClick={() => changeAge(1)} disabled={age >= 99} aria-label="Tambah umur">+</button>
            </div>
            <p id="age-hint" className="onboarding-age-hint">{answers.age ? (canNext ? "Terima kasih sudah berbagi." : "Usia yang dapat diisi adalah 10–99 tahun.") : "Masukkan usia kamu, antara 10 sampai 99 tahun."}</p>
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-options onboarding-options-gender">
            {genders.map((g, i) => <OptionPill key={g} selected={answers.gender === g} onClick={() => set("gender", g)}><span className="onboarding-option-icon">{i === 0 ? "♀" : "♂"}</span>{g}</OptionPill>)}
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-options">
            {statuses.map((s, i) => <OptionPill key={s} selected={answers.status === s} onClick={() => set("status", s)}><span className="onboarding-option-icon">{["▤", "▣", "⌘"][i]}</span>{s}</OptionPill>)}
          </div>
        )}

        {step === 4 && (
          <div className="onboarding-options onboarding-feelings">
            {feelings.map((f, i) => <OptionPill key={f} selected={answers.feelings.includes(f)} onClick={() => toggleFeeling(f)}><span className="onboarding-option-icon">{["◌", "☾", "〰", "♡", "☻", "✚"][i]}</span>{f}<span className="onboarding-check">{answers.feelings.includes(f) ? "✓" : "+"}</span></OptionPill>)}
          </div>
        )}

        <div className="onboarding-actions">
          <Button onClick={next} disabled={!canNext} className="onboarding-primary w-full">
            {step === 4 ? (loggedIn ? "Simpan Jawaban" : "Lanjut ke Pendaftaran") : "Berikutnya"} <span aria-hidden="true">→</span>
          </Button>
          {step === 3 && <button onClick={skipStatus} className="onboarding-skip">Lewati pertanyaan ini <span>→</span></button>}
          <p className="onboarding-privacy"><span>♧</span> Informasi ini digunakan untuk menyesuaikan pengalamanmu di Serasa.</p>
        </div>
      </div>
    </section>
  );
}
