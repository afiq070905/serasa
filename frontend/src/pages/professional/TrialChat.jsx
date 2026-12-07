import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ChatBubble from "../../components/ChatBubble";
import Icon from "../../components/Icon";
import { api } from "../../services/api";

const fmt = (s) => `${String(Math.floor(Math.max(s, 0) / 60)).padStart(2, "0")}:${String(Math.max(s, 0) % 60).padStart(2, "0")}`;

export default function ProfessionalConsultationRoom() {
  const { sessionId } = useParams();
  const [chat, setChat] = useState(null);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  const load = () => api(`/pro/chats/${sessionId}`).then(setChat).catch((e) => setError(e.message));
  useEffect(() => { load(); const id = setInterval(load, 3000); return () => clearInterval(id); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sessionId]);
  useEffect(() => {
    if (chat?.status !== "active") return undefined;
    const id = setInterval(() => setChat((c) => c && { ...c, remainingSec: Math.max(0, c.remainingSec - 1) }), 1000);
    return () => clearInterval(id);
  }, [chat?.status]);
  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [chat?.messages?.length]);

  const act = async (path, body) => {
    setSending(true); setError("");
    try { await api(`/pro/chats/${sessionId}/${path}`, { method: "POST", body }); await load(); return true; }
    catch (e) { setError(e.message); return false; }
    finally { setSending(false); }
  };
  const send = async (e) => { e.preventDefault(); const t = input.trim(); if (t && (await act("messages", { text: t }))) setInput(""); };

  if (!chat) return error ? <p className="mt-error" role="alert">{error}</p> : <div className="mt-skeleton h-96"/>;
  const ended = chat.status === "ended" || (chat.status === "active" && chat.remainingSec <= 0);

  return (
    <div className="mx-auto max-w-4xl space-y-4" data-testid="pro-room">
      <Link to="/portal-profesional" className="pro-chat-back-link"><Icon name="back" size={16}/> Kembali</Link>
      <div className={`pro-chat-timer ${chat.remainingSec <= 60 && chat.status === "active" ? "is-warning" : ""}`}>
        <div className="pro-timer-icon"><Icon name="clock" size={21}/></div>
        <div className="pro-timer-copy"><span>{chat.status === "waiting" ? "Belum dimulai" : ended ? "Sesi selesai" : "Sisa waktu"}</span><strong data-testid="pro-room-timer">{fmt(chat.remainingSec)}</strong></div>
        <p>{chat.testName ? `Hasil tes pengguna: ${chat.testName} · ${chat.testLabel}` : "Pengguna belum melampirkan hasil tes."}</p>
      </div>
      <section className="pro-chat-shell">
        <header className="pro-chat-header">
          <div className="pro-chat-person"><span className="pro-chat-avatar-fallback">{chat.userName[0].toUpperCase()}</span><div><span className="pro-chat-online"><i/> Pengguna SERASA</span><h1>{chat.userName}</h1><p>Trial chat 15 menit</p></div></div>
          {chat.status === "waiting" && <button onClick={() => act("accept")} disabled={sending} className="pro-chat-finish" data-testid="pro-accept"><Icon name="message" size={16}/> <span>Mulai sesi</span></button>}
          {chat.status === "active" && !ended && <button onClick={() => act("end")} disabled={sending} className="pro-chat-finish" data-testid="pro-end"><Icon name="shield" size={16}/> <span>Akhiri sesi</span></button>}
        </header>
        <div ref={listRef} className="pro-chat-messages" aria-live="polite" data-testid="pro-room-messages">
          {chat.messages.map((m) => <ChatBubble key={m.id} mine={m.sender === "pro"} text={m.text} name={chat.userName} photo=""/>)}
          {!chat.messages.length && <p className="py-8 text-center text-sm text-[#91a6a1]">Belum ada pesan. Sapa pengguna untuk memulai.</p>}
        </div>
        {error && <p className="mt-error mx-4" role="alert">{error}</p>}
        {ended ? <p className="p-5 text-center text-sm text-[#78918c]">Sesi ini sudah berakhir. Arahkan pengguna untuk mendaftar konsultasi resmi melalui call center fasilitas.</p> : (
          <form onSubmit={send} className="pro-chat-composer"><label className="pro-chat-input-wrap"><span className="sr-only">Tulis balasan</span><input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tulis balasan dengan empati..." maxLength={1000} data-testid="pro-input"/><small>{input.length}/1000</small></label><button type="submit" disabled={!input.trim() || sending} className="pro-chat-send" data-testid="pro-send"><Icon name="send" size={18}/><span>Kirim</span></button></form>
        )}
      </section>
    </div>
  );
}
