import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import { api } from "../../services/api";

export default function TestQuiz() {
  const { testKey } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const advance = useRef(null);

  useEffect(() => {
    api(`/assessments/tests/${testKey}`).then((t) => { setTest(t); setAnswers(Array(t.questions.length).fill(null)); }).catch((e) => setError(e.message));
    return () => clearTimeout(advance.current);
  }, [testKey]);

  if (error && !test) return <div className="mt-page"><p className="mt-error" role="alert">{error}</p><Link to="/tes-mental" className="dash-text-link">Kembali ke daftar tes</Link></div>;
  if (!test) return <div className="mt-page"><div className="mt-skeleton h-80" /></div>;

  const total = test.questions.length;
  const q = test.questions[index];
  const answered = answers.filter((a) => a != null).length;
  const isLast = index === total - 1;
  const complete = answered === total;

  const choose = (value) => {
    const next = answers.map((a, i) => (i === index ? value : a));
    setAnswers(next);
    clearTimeout(advance.current);
    if (!isLast) advance.current = setTimeout(() => setIndex((i) => Math.min(i + 1, total - 1)), 280);
  };

  const submit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const result = await api("/assessments", { method: "POST", body: { testKey: test.key, answers } });
      navigate(`/tes-mental/hasil/${result.id}`, { state: { result }, replace: true });
    } catch (e) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-page mt-quiz-page" data-testid="test-quiz-page">
      <div className="mt-quiz-top">
        <Link to="/tes-mental" className="pro-chat-back-link" data-testid="quiz-exit"><Icon name="back" size={16} /> Semua tes</Link>
        <span className="mt-chip"><Icon name="clipboard" size={14} /> {test.instrument}</span>
      </div>

      <section className="mt-quiz-card">
        <div className="mt-quiz-head">
          <div><span className="dash-kicker">{test.name.toUpperCase()}</span><p className="mt-quiz-prompt">{test.prompt}</p></div>
          <span className="mt-quiz-count" data-testid="quiz-progress-label">{index + 1}<i>/{total}</i></span>
        </div>
        <div className="mt-progress" aria-hidden="true"><span style={{ width: `${(answered / total) * 100}%` }} /></div>

        <div key={index} className="mt-question animate-fade-up">
          <h1 data-testid="quiz-question">{q.text}</h1>
          <div className="mt-options" role="radiogroup" aria-label={q.text}>
            {q.options.map((o) => (
              <button key={o.value} type="button" role="radio" aria-checked={answers[index] === o.value}
                className={`mt-option ${answers[index] === o.value ? "is-selected" : ""}`}
                onClick={() => choose(o.value)} data-testid={`quiz-option-${o.value}`}>
                <span className="mt-option-radio" aria-hidden="true" />
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="mt-error" role="alert" data-testid="quiz-error">{error}</p>}

        <div className="mt-quiz-actions">
          <button type="button" className="mt-btn-ghost" disabled={index === 0} onClick={() => { clearTimeout(advance.current); setIndex(index - 1); }} data-testid="quiz-prev"><Icon name="chevronLeft" size={16} /> Sebelumnya</button>
          {isLast || complete ? (
            <button type="button" className="mt-btn-primary" disabled={!complete || submitting} onClick={submit} data-testid="quiz-submit">
              {submitting ? <span className="mt-spinner" /> : <Icon name="sparkles" size={16} />} {submitting ? "Menghitung hasil..." : "Lihat hasil"}
            </button>
          ) : (
            <button type="button" className="mt-btn-primary" disabled={answers[index] == null} onClick={() => setIndex(index + 1)} data-testid="quiz-next">Berikutnya <Icon name="chevronRight" size={16} /></button>
          )}
        </div>
        <div className="mt-dots" aria-hidden="true">{answers.map((a, i) => <button key={i} type="button" tabIndex={-1} className={`${a != null ? "is-done" : ""} ${i === index ? "is-current" : ""}`} onClick={() => { clearTimeout(advance.current); setIndex(i); }} />)}</div>
      </section>
      <p className="mt-disclaimer"><Icon name="lock" size={15} /> Jawab sejujurnya sesuai yang kamu rasakan. Jawabanmu tersimpan aman dan hanya bisa dilihat olehmu.</p>
    </div>
  );
}
