import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { PRESETS, SOUNDS, useSound } from "../sound/SoundProvider";
import { fmtClock } from "../sound/MiniPlayer";

const TIMERS = [0, 15, 30, 60];

function SoundTile({ s, sound }) {
  const on = sound.active[s.id] != null;
  return (
    <article className={`sr-tile sr-tone-${s.tone} ${on ? "is-on" : ""}`} data-testid={`sound-tile-${s.id}`}>
      <button type="button" className="sr-tile-main" onClick={() => sound.toggle(s.id)} aria-pressed={on} data-testid={`sound-toggle-${s.id}`}>
        <span className="sr-tile-art" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>
        <span className="sr-tile-state"><Icon name={on ? "pause" : "play"} size={16} fill={!on} /></span>
        <strong>{s.name}</strong>
        <small>{s.hint}</small>
      </button>
      <label className={`sr-slider ${on ? "" : "is-disabled"}`}>
        <Icon name="volume" size={15} />
        <span className="sr-only">Volume {s.name}</span>
        <input type="range" min="0" max="1" step="0.01" disabled={!on} value={sound.active[s.id] ?? 0.6}
          onChange={(e) => sound.setVolume(s.id, Number(e.target.value))} data-testid={`sound-volume-${s.id}`} />
      </label>
    </article>
  );
}

export default function Soundscape() {
  const sound = useSound();
  const activeCount = Object.keys(sound.active).length;

  return (
    <main className="sr-page" data-testid="soundscape-page">
      <div className="sr-rain-bg" aria-hidden="true">{sound.active.rain != null && !sound.paused && Array.from({ length: 40 }, (_, i) => <i key={i} style={{ "--x": `${(i * 37) % 100}%`, "--d": `${0.6 + ((i * 13) % 10) / 10}s`, "--delay": `${(i * 7) % 20 / 10}s` }} />)}</div>
      <div className="sr-wrap">
        <div className="sr-top">
          <Link to="/self-care" className="sr-back" data-testid="soundscape-back"><Icon name="back" size={16} /> Self Care</Link>
          <span className="sr-badge"><Icon name="headphones" size={14} /> Pakai earphone untuk pengalaman terbaik</span>
        </div>

        <header className="sr-hero animate-fade-up">
          <span className="sr-kicker">SUARA RELAKSASI</span>
          <h1>Ciptakan suasana tenangmu sendiri.</h1>
          <p>Campur suara hujan, ombak, hutan, dan lainnya. Atur volumenya, pasang timer tidur, lalu biarkan pikiranmu beristirahat. Suara tetap berputar walau kamu pindah halaman.</p>
        </header>

        <section className="sr-presets" aria-label="Campuran siap pakai">
          {PRESETS.map((p, i) => (
            <button key={p.id} type="button" className="sr-preset animate-fade-up" style={{ animationDelay: `${i * 70}ms` }} onClick={() => sound.applyPreset(p.mix)} data-testid={`sound-preset-${p.id}`}>
              <span><Icon name={p.id === "sleep" ? "moon" : p.id === "focus" ? "book" : "heart"} size={18} /></span>
              <div><strong>{p.name}</strong><small>{p.desc}</small></div>
              <Icon name="arrow" size={15} className="sr-preset-arrow" />
            </button>
          ))}
        </section>

        <section className="sr-grid" aria-label="Pilihan suara">
          {SOUNDS.map((s) => <SoundTile key={s.id} s={s} sound={sound} />)}
        </section>

        <section className="sr-controls" data-testid="sound-controls">
          <div className="sr-control-block">
            <span className="sr-label">Volume utama</span>
            <label className="sr-slider">
              <Icon name="volume" size={16} />
              <span className="sr-only">Volume utama</span>
              <input type="range" min="0" max="1" step="0.01" value={sound.master} onChange={(e) => sound.setMaster(Number(e.target.value))} data-testid="sound-master-volume" />
            </label>
          </div>
          <div className="sr-control-block">
            <span className="sr-label">Timer tidur {sound.timerLeft != null && <b data-testid="sound-timer-left">· {fmtClock(sound.timerLeft)}</b>}</span>
            <div className="sr-chips">
              {TIMERS.map((m) => (
                <button key={m} type="button" disabled={!activeCount && m > 0}
                  className={m === 0 && sound.timerLeft == null ? "is-active" : ""}
                  onClick={() => sound.setTimer(m)} data-testid={`sound-timer-${m}`}>
                  {m === 0 ? "Mati" : `${m} mnt`}
                </button>
              ))}
            </div>
          </div>
          <div className="sr-control-actions">
            <button type="button" className="sr-action" disabled={!activeCount} onClick={sound.togglePause} data-testid="sound-pause-all">
              <Icon name={sound.paused ? "play" : "pause"} size={16} fill={sound.paused} /> {sound.paused ? "Lanjutkan" : "Jeda"}
            </button>
            <button type="button" className="sr-action is-ghost" disabled={!activeCount} onClick={sound.stopAll} data-testid="sound-stop-all">Hentikan semua</button>
          </div>
        </section>

        <p className="sr-note"><Icon name="info" size={15} /> Suara dibuat langsung di perangkatmu, jadi tetap bisa dipakai tanpa koneksi internet setelah halaman dibuka.</p>
      </div>
    </main>
  );
}
