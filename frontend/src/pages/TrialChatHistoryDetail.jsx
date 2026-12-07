import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ChatBubble from "../components/ChatBubble";
import Icon from "../components/Icon";
import { api } from "../services/api";
import { timeAgo } from "../utils/date";
export default function TrialChatHistoryDetail(){
 const {id}=useParams();const [chat,setChat]=useState(null);const [error,setError]=useState("");
 useEffect(()=>{api(`/trial-chats/${id}`).then(setChat).catch(e=>setError(e.message))},[id]);
 if(error)return <div className="mx-auto max-w-3xl p-6"><p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p><Link to="/trial-chat/riwayat" className="mt-4 inline-block text-sm font-bold text-[#2d7471]">Kembali ke riwayat</Link></div>;
 if(!chat)return <div className="mx-auto max-w-3xl p-6"><div className="mt-skeleton h-80"/></div>;
 return <div className="mx-auto max-w-3xl space-y-4 px-4 py-8 sm:px-6"><Link to="/trial-chat/riwayat" className="inline-flex items-center gap-2 text-sm font-semibold text-[#52736c]"><Icon name="back" size={16}/> Kembali ke riwayat</Link><header className="rounded-2xl border border-[#e1ece8] bg-white p-5"><p className="text-xs font-bold uppercase tracking-wider text-[#8aa19a]">ARSIP PERCAKAPAN</p><h1 className="mt-2 text-xl font-extrabold text-[#245e5b]">{chat.proName}</h1><p className="mt-1 text-xs text-[#8aa19a]">Dimulai {timeAgo(chat.startedAt)} · Trial chat 15 menit · {chat.status==="ended"?"Selesai":"Belum selesai"}</p></header><section className="rounded-2xl border border-[#e1ece8] bg-white p-4 sm:p-6"><div className="mb-4 flex items-center gap-2 border-b border-[#edf2ef] pb-3 text-sm font-bold text-[#52736c]"><Icon name="message" size={17}/> Pesan percakapan <span className="ml-auto text-xs font-medium text-[#9aada7]">{chat.messages.length} pesan</span></div>{chat.messages.length?<div className="space-y-3">{chat.messages.map(m=><ChatBubble key={m.id} mine={m.sender==="user"} text={m.text} name={chat.proName} photo={chat.proPhoto}/>)}</div>:<p className="py-10 text-center text-sm text-[#8aa19a]">Tidak ada pesan pada sesi ini.</p>}</section><p className="text-center text-[11px] leading-5 text-[#9aaba5]">Riwayat ini bersifat pribadi. Trial chat merupakan sesi perkenalan singkat, bukan konsultasi resmi.</p></div>
}
