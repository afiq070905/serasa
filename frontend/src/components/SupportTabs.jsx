import { useState } from "react";
import { supportTabs } from "../data";
import Button from "./Button";
import Photo from "./Photo";

const symbols = {
  peer: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20"/><circle cx="9" cy="7" r="4"/><path d="M22 20v-1.5a4 4 0 0 0-3-3.87M16 3.2a4 4 0 0 1 0 7.6"/></svg>,
  pro: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="M9 12h6M12 9v6"/></svg>,
  self: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>,
};

export default function SupportTabs() {
  const [active, setActive] = useState(0);
  const tab = supportTabs[active];

  return (
    <div className="serasa-support-explorer">
      <div role="tablist" aria-label="Pilihan dukungan Serasa" className="serasa-support-tabs">
        {supportTabs.map((t, i) => (
          <button key={t.id} role="tab" aria-selected={i === active} aria-controls="serasa-support-panel" onClick={() => setActive(i)} className={`serasa-support-tab ${i === active ? "is-active" : ""}`}>
            <span className="serasa-support-tab-icon">{symbols[t.id]}</span>{t.label}
          </button>
        ))}
      </div>

      <div key={tab.id} id="serasa-support-panel" role="tabpanel" className={`serasa-support-panel serasa-support-${tab.id}`}>
        <div className="serasa-support-photo-wrap">
          <Photo src={tab.image} alt={`Ilustrasi ${tab.title}`} className="serasa-support-photo" />
          <span className="serasa-photo-caption">Temukan ruang yang tepat untukmu</span>
        </div>
        <div className="serasa-support-content">
          <span className="serasa-kicker">PILIHAN DUKUNGAN</span>
          <h3>{tab.title}</h3>
          <p>{tab.desc}</p>
          <Button to="/mulai" variant="white" className="serasa-support-cta">Jelajahi {tab.title} <span aria-hidden="true">→</span></Button>
        </div>
        <span className="serasa-support-number">0{active + 1}<i> / 03</i></span>
      </div>
      <div className="serasa-support-dots" aria-label="Pilih jenis dukungan">
        {supportTabs.map((t, i) => <button key={t.id} onClick={() => setActive(i)} aria-label={`Tampilkan ${t.label}`} aria-pressed={i === active} className={i === active ? "is-active" : ""} />)}
      </div>
    </div>
  );
}
