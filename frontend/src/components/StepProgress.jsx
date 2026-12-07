export default function StepProgress({ total = 4, filled = 0, onBack }) {
  return (
    <div className="onboarding-progress" aria-label={`Langkah ${Math.min(filled + 1, total)} dari ${total}`}>
      <button type="button" onClick={onBack} aria-label="Kembali ke langkah sebelumnya" className="onboarding-back">
        <span aria-hidden="true">←</span>
      </button>
      <div className="onboarding-progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(filled + 1, total)}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`onboarding-progress-segment ${i < filled ? "is-complete" : ""} ${i === filled ? "is-current" : ""}`} />
        ))}
      </div>
    </div>
  );
}
