import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Button from "../../components/Button";
import ChatBubble from "../../components/ChatBubble";
import Icon from "../../components/Icon";
import Photo from "../../components/Photo";
import StarRating from "../../components/StarRating";
import useCatalog, { ROLE_LABEL } from "../../services/catalog";
import { api } from "../../services/api";

const TRIAL_SECONDS = 15 * 60;
const sessionKey = (proId) => `serasa:trial:${proId}`;

function fmt(s) {
  const t = Math.max(s, 0);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export default function Chat() {
  const { proId } = useParams();
  const { professionals, facilities, ready } = useCatalog();
  const pro = professionals.find((p) => p.id === Number(proId));
  if (!pro && !ready) return <div className="pro-chat-page"><div className="mt-skeleton h-96" /></div>;
  if (!pro) return <div className="pro-chat-page"><section className="pro-chat-result"><span className="pro-result-icon"><Icon name="user" size={28}/></span><h1>Profesional tidak ditemukan</h1><p>Profil yang kamu cari mungkin sudah tidak tersedia.</p><Link to="/professional-help" className="pro-chat-back-link">Kembali ke Professional Help <Icon name="arrow" size={15}/></Link></section></div>;
  const facility = facilities.find((f) => f.proIds.includes(pro.id));
  return <ChatSession key={pro.id} pro={pro} facility={facility} />;
}

// Membuat sesi baru, atau melanjutkan sesi aktif yang tersimpan (misalnya setelah halaman dimuat ulang)
async function openSession(proId, assessmentId) {
  const saved = sessionStorage.getItem(sessionKey(proId));
  if (saved) {
    const chat = await api(`/trial-chats/${saved}`).catch(() => null);
    if (chat && chat.status !== "ended") return chat;
  }
  const chat = await api("/trial-chats", { method: "POST", body: { professionalId: proId, assessmentId } });
  sessionStorage.setItem(sessionKey(proId), chat.id);
  return chat;
}

function ChatSession({ pro, facility }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [chat, setChat] = useState(null);
  const [phase, setPhase] = useState("loading");
  const [seconds, setSeconds] = useState(TRIAL_SECONDS);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState("waiting");
  const [sending, setSending] = useState(false);
  const [rating, setRating] = useState(0);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    openSession(pro.id, Number(params.get("asesmen")) || undefined)
      .then((c) => { setChat(c); setMessages(c.messages); setSeconds(c.remainingSec); setStatus(c.status); setPhase("chat"); })
      .catch((e) => { setError(e.message); setPhase("error"); });
  }, [pro.id, params]);

  // Ambil pesan baru dari dokter setiap 3 detik
  useEffect(() => {
    if (phase !== "chat" || !chat) return undefined;
    const id = setInterval(() => {
      api(`/trial-chats/${chat.id}`).then((c) => {
        setMessages((m) => (c.messages.length !== m.filter((x) => !String(x.id).startsWith("tmp")).length ? c.messages : m));
        setStatus(c.status);
        setSeconds(c.remainingSec);
        if (c.status === "ended") finish(true);
      }).catch(() => {});
    }, 3000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, chat]);
  useEffect(() => {
    if (phase !== "chat" || status !== "active") return undefined;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [phase, status]);
  useEffect(() => {
    if (phase === "chat" && status === "active" && seconds <= 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, phase]);
  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [messages, status]);

  function finish(byServer = false) {
    setPhase((p) => (p === "chat" ? "ended" : p));
    sessionStorage.removeItem(sessionKey(pro.id));
    if (!byServer && chat) api(`/trial-chats/${chat.id}/end`, { method: "POST" }).catch(() => {});
  }

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || phase !== "chat" || sending) return;
    const tempId = `tmp-${Date.now()}`;
    setMessages((m) => [...m, { id: tempId, sender: "user", text }]);
    setInput("");
    setSending(true);
    setError("");
    try {
      const { message } = await api(`/trial-chats/${chat.id}/messages`, { method: "POST", body: { text } });
      setMessages((m) => m.map((x) => (x.id === tempId ? message : x)));
    } catch (err) {
      if (err.code === "TRIAL_ENDED") { finish(true); return; }
      setMessages((m) => m.filter((x) => x.id !== tempId));
      setInput(text);
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function submitRating() {
    await api(`/trial-chats/${chat.id}`, { method: "PATCH", body: { rating } }).catch(() => {});
    setPhase("continue");
  }

  if (phase === "loading" || phase === "error") {
    return (
      <div className="pro-chat-page" data-testid="trial-chat-loading">
        <section className="pro-chat-result">
          <span className="pro-result-icon"><Icon name={phase === "error" ? "info" : "message"} size={28}/></span>
          <h1>{phase === "error" ? "Trial chat belum bisa dimulai" : `Menghubungkan dengan ${pro.name}...`}</h1>
          <p>{phase === "error" ? error : "Menyiapkan ruang percakapan pribadimu."}</p>
          {phase === "error" ? <Link to="/professional-help" className="pro-chat-back-link">Kembali ke Professional Help <Icon name="arrow" size={15}/></Link> : <span className="mt-spinner is-dark" />}
        </section>
      </div>
    );
  }

  if (phase !== "chat") {
    const sent = messages.filter((m) => m.sender === "user").length;
    return (
      <div className="pro-chat-page pro-chat-completion-page" data-testid="trial-chat-completion">
        <div className="pro-chat-completion-top"><Link to="/professional-help" className="pro-chat-back-link"><Icon name="back" size={16}/> Professional Help</Link><span className="pro-trial-pill"><Icon name="shield" size={14}/> Ruang konsultasi pribadi</span></div>
        <section className="pro-chat-result" key={phase}>
          <div className={`pro-result-icon ${phase === "ended" ? "is-ended" : phase === "rating" ? "is-rating" : "is-continue"}`}>
            <Icon name={phase === "ended" ? "shield" : phase === "rating" ? "star" : "heart"} size={30}/>
          </div>
          {phase === "ended" && <><span className="pro-result-kicker">TRIAL CHAT SELESAI</span><h1>Terima kasih sudah berbagi.</h1><p>Sesi percakapan singkatmu bersama <strong>{pro.name}</strong> telah selesai. Semoga kamu merasa sedikit lebih lega setelah bercerita.</p><div className="pro-result-summary"><span><Icon name="clock" size={16}/> Durasi digunakan</span><strong>{fmt(TRIAL_SECONDS - Math.max(seconds, 0))}</strong><span><Icon name="comment" size={16}/> Pesan terkirim</span><strong>{sent} pesan</strong></div><Button variant="teal" onClick={() => setPhase("rating")} className="pro-result-primary" data-testid="trial-continue-rating">Lanjutkan <Icon name="arrow" size={16}/></Button></>}
          {phase === "rating" && <><span className="pro-result-kicker">BANTU KAMI MENJADI LEBIH BAIK</span><h1>Bagaimana pengalamanmu?</h1><p>Berikan penilaian untuk sesi trial bersama <strong>{pro.name}</strong>.</p><div className="pro-result-rating"><StarRating value={rating} onChange={setRating}/></div><Button variant="teal" onClick={submitRating} disabled={!rating} className="pro-result-primary disabled:opacity-40" data-testid="trial-submit-rating">Kirim penilaian <Icon name="arrow" size={16}/></Button></>}
          {phase === "continue" && <><span className="pro-result-kicker">LANGKAH BERIKUTNYA</span><h1>Ingin melanjutkan perjalanan dukunganmu?</h1><p>Untuk konsultasi resmi bersama {pro.name}, pendaftaran dilakukan melalui call center atau datang langsung ke {facility ? facility.name : "fasilitas"}.</p><div className="pro-result-actions"><Button variant="teal" className="pro-result-primary" onClick={() => navigate("/professional-help", { state: { openFacility: facility?.id, referral: true } })} data-testid="trial-registration-cta">Cara mendaftar di {facility ? facility.name : "fasilitas"} <Icon name="arrow" size={15}/></Button><Button variant="white" to="/tes-mental">Cek kesehatan mental</Button></div><div className="mt-4 flex flex-wrap items-center gap-4"><Link to="/professional-help/panduan-pendaftaran" className="pro-chat-history-link">Baca panduan pendaftaran <Icon name="arrow" size={14}/></Link><Link to="/trial-chat/riwayat" className="pro-chat-history-link">Lihat riwayat percakapan <Icon name="history" size={14}/></Link></div></>}
        </section>
      </div>
    );
  }

  const progress = Math.max(0, (seconds / TRIAL_SECONDS) * 100);
  return (
    <div className="pro-chat-page" data-testid="trial-chat-page">
      <div className="pro-chat-topbar"><Link to="/professional-help" className="pro-chat-back-link"><Icon name="back" size={16}/> Kembali ke layanan</Link><span className="pro-trial-pill"><Icon name="shield" size={14}/> Trial chat · 15 menit</span></div>
      <div className={`pro-chat-timer ${seconds <= 60 ? "is-warning" : ""}`} role="timer" aria-live="off">
        <div className="pro-timer-icon"><Icon name="clock" size={21}/></div><div className="pro-timer-copy"><span>Sisa waktu trial</span><strong data-testid="trial-timer">{fmt(seconds)}</strong></div><div className="pro-timer-progress"><span style={{ width: `${progress}%` }}/></div><p>{status === "waiting" ? "Timer mulai berjalan saat profesional bergabung." : "Gunakan waktu ini untuk menyampaikan hal yang ingin kamu ceritakan."}</p>
      </div>
      <section className="pro-chat-shell">
        <header className="pro-chat-header">
          <div className="pro-chat-person"><Photo src={pro.photo} alt="" className="pro-chat-avatar" fallback={<span className="pro-chat-avatar-fallback">{pro.name.replace(/^dr\.\s*/i, "")[0]}</span>}/><div><span className="pro-chat-online"><i/> {status === "waiting" ? "Menunggu bergabung" : ROLE_LABEL[pro.role] || "Trial session"}</span><h1>{pro.name}</h1><p>{facility ? facility.name : "Professional Help SERASA"}</p></div></div>
          <button onClick={finish} className="pro-chat-finish" type="button" data-testid="trial-finish"><Icon name="shield" size={16}/> <span>Selesaikan sesi</span></button>
        </header>
        <div className="pro-chat-notice"><Icon name="lock" size={15}/><span>Ruang percakapan pribadi. Ceritakan hanya hal yang nyaman untuk kamu bagikan.</span></div>
        <div ref={listRef} className="pro-chat-messages" aria-live="polite" data-testid="trial-messages">
          <div className="pro-chat-day-divider"><span>Hari ini</span></div>
          {messages.map((m) => <ChatBubble key={m.id} mine={m.sender === "user"} text={m.text} name={pro.name} photo={pro.photo}/>)}
          {status === "waiting" && <div className="pro-chat-typing" data-testid="trial-waiting"><span className="typing-avatar">{pro.name.replace(/^dr\.\s*/i, "")[0]}</span><span>Menunggu {pro.name} bergabung. Kamu sudah bisa mulai menulis ceritamu.</span><i/><i/><i/></div>}
        </div>
        {error && <p className="mt-error mx-4" role="alert" data-testid="trial-error">{error}</p>}
        <form onSubmit={send} className="pro-chat-composer"><label className="pro-chat-input-wrap"><span className="sr-only">Tulis pesan</span><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tulis ceritamu di sini..." maxLength={1000} data-testid="trial-input"/><small>{input.length}/1000</small></label><button type="submit" disabled={!input.trim() || sending} className="pro-chat-send" data-testid="trial-send"><Icon name="send" size={18}/><span>Kirim</span></button></form>
        <p className="pro-chat-disclaimer">Trial chat adalah perkenalan singkat dengan profesional, bukan layanan darurat atau pengganti konsultasi profesional. Jika kamu membutuhkan bantuan segera, hubungi 119 ext. 8 atau fasilitas kesehatan terdekat.</p>
      </section>
    </div>
  );
}
