import { Link, useLocation } from "react-router-dom";
import Icon from "../components/Icon";
import { SOUNDS, useSound } from "./SoundProvider";

export const fmtClock = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

// Pemutar mini yang tetap tampil saat pengguna berpindah halaman
export default function MiniPlayer() {
  const sound = useSound();
  const { pathname } = useLocation();
  if (!sound.hasSound || pathname.startsWith("/self-care/suara-relaksasi")) return null;
  const names = SOUNDS.filter((s) => sound.active[s.id] != null).map((s) => s.name).join(" + ");

  return (
    <div className="sr-mini" data-testid="sound-mini-player" role="region" aria-label="Pemutar suara relaksasi">
      <span className={`sr-mini-eq ${sound.isPlaying ? "is-on" : ""}`} aria-hidden="true"><i /><i /><i /></span>
      <Link to="/self-care/suara-relaksasi" className="sr-mini-copy" data-testid="sound-mini-open">
        <small>Suara relaksasi{sound.timerLeft != null ? ` · ${fmtClock(sound.timerLeft)}` : ""}</small>
        <strong>{names}</strong>
      </Link>
      <button type="button" onClick={sound.togglePause} className="sr-mini-btn" aria-label={sound.paused ? "Putar" : "Jeda"} data-testid="sound-mini-toggle">
        <Icon name={sound.paused ? "play" : "pause"} size={16} fill={sound.paused} />
      </button>
      <button type="button" onClick={sound.stopAll} className="sr-mini-btn is-ghost" aria-label="Hentikan semua suara" data-testid="sound-mini-stop">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}
