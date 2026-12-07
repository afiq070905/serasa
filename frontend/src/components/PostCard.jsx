import { useEffect, useState } from "react";
import Icon from "./Icon";
import { api } from "../services/api";
import { timeAgo } from "../utils/date";

const fmt = (n) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n);
const STATUS = { draft: "Draft", archive: "Arsip" };

function Comments({ postId, onAdded }) {
  const [list, setList] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { api(`/posts/${postId}/comments`).then(setList).catch(() => setList([])); }, [postId]);
  const send = async (e) => {
    e.preventDefault();
    try { const c = await api(`/posts/${postId}/comments`, { method: "POST", body: { text } }); setList((l) => [...l, c]); setText(""); onAdded(); }
    catch (err) { setError(err.message); }
  };
  return (
    <div className="mt-4 space-y-2 border-t border-purple-100 pt-4">
      {(list || []).map((c) => <p key={c.id} className="rounded-xl bg-white px-4 py-2 text-xs text-neutral-800"><strong>{c.mine ? "Kamu" : "Anonymous"}</strong> · {c.text}</p>)}
      <form onSubmit={send} className="flex gap-2"><input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Tulis balasan yang suportif..." className="flex-1 rounded-full bg-white px-4 py-2 text-xs outline-none focus:ring-2 focus:ring-lilac" data-testid={`post-comment-input-${postId}`}/><button disabled={!text.trim()} className="rounded-full bg-neutral-900 px-4 text-xs font-semibold text-white disabled:opacity-40" data-testid={`post-comment-send-${postId}`}>Kirim</button></form>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function PostCard({ post, onReact, actions }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [comments, setComments] = useState(post.comments);
  const share = () => navigator.clipboard?.writeText(post.text);
  return (
    <article className="animate-fade-up rounded-2xl bg-[#faf5ff] p-5 shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg" data-testid={`post-${post.id}`}>
      <header className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-neutral-900 text-white" aria-hidden="true">{post.mine ? "K" : "A"}</span>
          <div><div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-neutral-900">{post.mine ? "Kamu" : "Anonymous"}</p>{STATUS[post.status] && <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[10px]">{STATUS[post.status]}</span>}</div>
            <p className="text-xs text-neutral-500">{timeAgo(post.createdAt)}</p></div>
        </div>
        {actions && <div className="relative"><button onClick={() => setMenu(!menu)} aria-label="Opsi lainnya" className="text-neutral-900" data-testid={`post-menu-${post.id}`}><Icon name="dots" /></button>
          {menu && <div className="absolute right-0 z-10 mt-1 w-40 overflow-hidden rounded-xl bg-white shadow-lg">{actions.map((a) => <button key={a.label} onClick={() => { setMenu(false); a.onClick(); }} className="block w-full px-4 py-2 text-left text-xs hover:bg-[#faf5ff]">{a.label}</button>)}</div>}</div>}
      </header>
      <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-neutral-900">{post.text}</p>
      <ul className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-neutral-900">{post.tags.map((t) => <li key={t}>#{t}</li>)}</ul>
      {post.status === "published" && <footer className="mt-5 flex justify-between text-sm font-semibold text-neutral-900">
        <button onClick={() => onReact(post.id, "like")} aria-pressed={post.liked} className={`flex items-center gap-2 transition active:scale-90 ${post.liked ? "text-red-500" : ""}`} data-testid={`post-like-${post.id}`}><Icon name="heart" fill={post.liked} /> {fmt(post.likes)}</button>
        <button onClick={() => setOpen(!open)} className={`flex items-center gap-2 transition active:scale-90 ${open ? "text-purple-700" : ""}`} data-testid={`post-comments-${post.id}`}><Icon name="comment" /> {fmt(comments)}</button>
        <button onClick={() => onReact(post.id, "save")} aria-pressed={post.saved} className="flex items-center gap-2 transition active:scale-90" data-testid={`post-save-${post.id}`}><Icon name="save" fill={post.saved} /> {fmt(post.saves)}</button>
        <button onClick={share} className="flex items-center gap-2 transition active:scale-90" aria-label="Salin cerita"><Icon name="share" /></button>
      </footer>}
      {open && <Comments postId={post.id} onAdded={() => setComments((n) => n + 1)} />}
    </article>
  );
}
