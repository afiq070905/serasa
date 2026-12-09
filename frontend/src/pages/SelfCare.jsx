import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import useLocalStorage from "../hooks/useLocalStorage";
import useApiList from "../hooks/useApiList";
import { api } from "../services/api";
import { localDateKey, timeAgo } from "../utils/date";
import Logo from "../components/Logo";

const PINK = "#ffb1b2";
const PALE = "#fff4f5";
const MOODS = [
  { key: "buruk", label: "Buruk", emoji: "😞", color: "#ff6262", score: 1 },
  { key: "lelah", label: "Lelah", emoji: "😔", color: "#ff9a59", score: 2 },
  { key: "biasa", label: "Biasa", emoji: "😐", color: "#eee36e", score: 3 },
  { key: "baik", label: "Baik", emoji: "🙂", color: "#c7dca0", score: 4 },
  { key: "bahagia", label: "Bahagia", emoji: "😆", color: "#65d19a", score: 5 },
];
function I({ name, size = 21 }) {
  const paths = {
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22M20 3v17"/></>,
    folder: <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>,
    trash: <><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7M14 10v7"/></>,
    search: <><circle cx="10.8" cy="10.8" r="7.3"/><path d="m16.2 16.2 4.5 4.5"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    close: <path d="m6 6 12 12M18 6 6 18"/>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/></>,
    back: <><circle cx="12" cy="12" r="9"/><path d="m12 8-4 4 4 4M8 12h8"/></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></>,
    upload: <><path d="M12 16V3m-5 5 5-5 5 5"/><path d="M4 15v5h16v-5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    chevronLeft: <path d="m15 18-6-6 6-6"/>,
    chevronRight: <path d="m9 18 6-6-6-6"/>,
    restore: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
const todayKey = () => localDateKey();
function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return <div className="sc-error" role="alert" data-testid="selfcare-error"><I name="info" size={16}/> {error}{onRetry && <button onClick={onRetry}>Coba lagi</button>}</div>;
}
function SkeletonList() { return <div className="sc-journal-list">{[0,1,2].map(i=><div key={i} className="mt-skeleton h-40"/>)}</div>; }
const fmtDate = (date) => new Date(date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

export function SelfCareHome() {
  const { user } = useSelfCareUser();
  const navigate = useNavigate();
  const [moodDone, setMoodDone] = useState(null);
  useEffect(() => {
    let active = true;
    api("/moods").then((items) => {
      if (active) setMoodDone(items.some((entry) => entry.date === todayKey()));
    }).catch(() => { if (active) setMoodDone(null); });
    return () => { active = false; };
  }, []);
  return <main className="sc-home min-h-[calc(100vh-1px)]">
    <Link to="/dashboard" className="sc-logo" aria-label="Kembali ke dashboard"><Logo /></Link>
    <section className="sc-home-content sc-home-content-enhanced">
      <span className="sc-home-eyebrow">RUANG PERSONAL SERASA</span>
      <h1>Selamat datang<br/>di Self Care, {user.name || "Teman"}!</h1>
      <p>Aktivitas apa yang ingin kamu lakukan hari ini?</p>
      {moodDone === false && <div className="sc-mood-reminder" role="status">
        <span className="sc-reminder-icon"><I name="heart" size={21}/></span>
        <div><strong>Sudah check-in dengan dirimu hari ini?</strong><small>Kamu belum mengisi mood hari ini. Luangkan waktu sejenak untuk mengenali perasaanmu.</small></div>
        <button onClick={() => navigate("/self-care/mood-tracker")}>Isi Mood <I name="arrow" size={14}/></button>
      </div>}
      <div className="sc-choice-grid">
        <button className="sc-choice sc-choice-mood" onClick={() => navigate("/self-care/mood-tracker")} data-testid="selfcare-mood"><span className="sc-choice-icon"><I name="heart" size={25}/></span><span className="sc-choice-copy"><strong>Mood Tracker</strong><small>Pahami dan catat suasana hatimu.</small></span><span className="sc-choice-action">Lanjutkan <I name="arrow" size={16}/></span></button>
        <button className="sc-choice sc-choice-journal" onClick={() => navigate("/self-care/journaling")} data-testid="selfcare-journal"><span className="sc-choice-icon"><I name="book" size={25}/></span><span className="sc-choice-copy"><strong>Journaling</strong><small>Tuangkan pikiran dan ceritamu.</small></span><span className="sc-choice-action">Lanjutkan <I name="arrow" size={16}/></span></button>
        <button className="sc-choice sc-choice-sound" onClick={() => navigate("/self-care/suara-relaksasi")} data-testid="selfcare-sound"><span className="sc-choice-icon"><I name="heart" size={25}/></span><span className="sc-choice-copy"><strong>Suara Relaksasi <em>Baru</em></strong><small>Temukan ketenangan melalui suara.</small></span><span className="sc-choice-action">Dengarkan <I name="arrow" size={16}/></span></button>
      </div>
      <div className="sc-home-footnote">Tidak perlu terburu-buru. Mulai dari hal kecil untuk dirimu sendiri.</div>
      <Link to="/dashboard" className="sc-back-dashboard">Kembali ke Dashboard</Link>
    </section>
  </main>;
}
function useSelfCareUser() {
  const [user] = useLocalStorage("serasa:user", { name: "Teman" });
  return { user: user || { name: "Teman" } };
}

export function MoodTracker() {
  const { user } = useSelfCareUser();
  const { items: entries, setItems: setEntries, error, setError, reload } = useApiList("/moods");
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [selected, setSelected] = useState(todayKey);
  const year = month.getFullYear(), m = month.getMonth();
  const firstDay = new Date(year, m, 1).getDay();
  const offset = (firstDay + 6) % 7;
  const days = new Date(year, m + 1, 0).getDate();
  const monthLabel = month.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
  const map = useMemo(() => Object.fromEntries(entries.map(e => [e.date, e])), [entries]);
  const record = map[selected];
  const weekly = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    return { label: ["Min","Sen","Sel","Rab","Kam","Jum","Sab"][d.getDay()], entry: map[localDateKey(d)] };
  });
  const currentMonthEntries = entries.filter(e => e.date.startsWith(`${year}-${String(m+1).padStart(2,"0")}`));
  const average = entries.length ? (entries.reduce((s,e)=>s+(MOODS.find(x=>x.key===e.mood)?.score||0),0)/entries.length).toFixed(1) : "0";
  const best = entries.length ? [...entries].sort((a,b)=>(MOODS.find(x=>x.key===b.mood)?.score||0)-(MOODS.find(x=>x.key===a.mood)?.score||0))[0] : null;
  const streak = (() => { let n=0, d=new Date(); while(map[localDateKey(d)]) { n++; d.setDate(d.getDate()-1); } return n; })();
  const saveMood = (mood) => {
    if (selected > todayKey()) { setError("Mood hanya bisa dicatat untuk hari ini atau hari sebelumnya."); return; }
    const prev = entries;
    setError("");
    setEntries(list => [...list.filter(e=>e.date!==selected), { date:selected, mood }].sort((a,b)=>a.date.localeCompare(b.date)));
    api(`/moods/${selected}`, { method: "PUT", body: { mood } }).catch((e) => { setEntries(prev); setError(e.message); });
  };
  const changeMonth = (delta) => setMonth(new Date(year, m+delta, 1));
  const cells = [...Array(offset).fill(null), ...Array.from({length:days},(_,i)=>i+1)];
  while (cells.length % 7) cells.push(null);
  return <main className="sc-mood-page">
    <div className="sc-mood-wrap">
      <Link to="/self-care" className="sc-pill-dark"><I name="back" size={15}/> Kembali</Link>
      <div className="sc-mood-heading"><div><h1>Mood Tracker</h1><p>Mari pantau mood dan kesehatan mentalmu hari ini, {user.name || "Teman"}!</p></div><span className="sc-date-chip"><I name="calendar" size={14}/> {new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"short",year:"numeric"})}</span></div>
      <ErrorNote error={error} onRetry={reload}/>
      <section className="sc-panel sc-week-panel">
        <h2>Tren Mingguan</h2>
        <div className="sc-week-bars">{weekly.map((d,i)=><div className="sc-week-col" key={i}><div className="sc-week-track"><span style={{height:d.entry?`${d.entry.mood==="buruk"?25:d.entry.mood==="lelah"?40:d.entry.mood==="biasa"?55:d.entry.mood==="baik"?75:100}%`:"0%",background:MOODS.find(x=>x.key===d.entry?.mood)?.color||"transparent"}}/></div><small>{d.label}</small></div>)}</div>
        <p className="sc-panel-caption">Tren mood 7 hari terakhir</p>
      </section>
      <section className="sc-panel sc-daily-panel">
        <h2>Rincian Hari</h2>
        {weekly.map((d,i)=><div className="sc-progress-row" key={i}><span>{d.label}</span><div><i style={{width:d.entry?`${d.entry.mood==="buruk"?22:d.entry.mood==="lelah"?38:d.entry.mood==="biasa"?55:d.entry.mood==="baik"?76:100}%`:"0%",background:MOODS.find(x=>x.key===d.entry?.mood)?.color||"transparent"}}/></div></div>)}
        <p className="sc-panel-caption">Rincian suasana hati 7 hari terakhir</p>
      </section>
      <section className="sc-panel sc-calendar-panel">
        <div className="sc-month-head"><button onClick={()=>changeMonth(-1)} aria-label="Bulan sebelumnya"><I name="chevronLeft" size={24}/></button><h2>{monthLabel}</h2><button onClick={()=>changeMonth(1)} aria-label="Bulan berikutnya"><I name="chevronRight" size={24}/></button></div>
        <div className="sc-calendar-grid">{["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(x=><div className="sc-weekday" key={x}>{x}</div>)}
          {cells.map((day,i)=>{ const date=day?`${year}-${String(m+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`:null; const entry=date&&map[date]; const mood=entry&&MOODS.find(x=>x.key===entry.mood); return <button key={i} disabled={!day} className={`sc-day ${entry?"has-mood":""} ${selected===date?"selected":""} ${date===todayKey()?"is-today":""}`} data-testid={day?`mood-day-${date}`:undefined} style={mood?{"--mood-color":mood.color}:undefined} onClick={()=>setSelected(date)}><span>{day||""}</span>{mood&&<small>{mood.emoji}</small>}</button>;})}
        </div>
        <div className="sc-calendar-footer"><span>{currentMonthEntries.length} dari {days} hari tercatat</span><div className="sc-legend">Mood: {MOODS.map(x=><i key={x.key} title={x.label} style={{background:x.color}}/>)}</div></div>
        <div className="sc-selected-mood"><strong>{fmtDate(selected)}</strong><span>{record?`Mood: ${MOODS.find(x=>x.key===record.mood)?.label}`:"Belum ada catatan mood"}</span><div>{MOODS.map(x=><button key={x.key} title={x.label} aria-label={x.label} onClick={()=>saveMood(x.key)} className={record?.mood===x.key?"active":""} data-testid={`mood-set-${x.key}`}>{x.emoji}</button>)}</div></div>
      </section>
      <div className="sc-stat-grid">
        <div className="sc-stat"><I name="calendar"/><strong data-testid="mood-total">{entries.length}</strong><span>Total Catatan</span></div>
        <div className="sc-stat"><I name="calendar"/><strong>{streak}</strong><span>Hari Beruntun</span></div>
        <div className="sc-stat"><I name="heart"/><strong>{average}/5</strong><span>Rata-rata Mood</span></div>
        <div className="sc-stat"><strong className="sc-stat-emoji">{best?MOODS.find(x=>x.key===best.mood)?.emoji:"—"}</strong><b>{best?MOODS.find(x=>x.key===best.mood)?.label:"Belum ada"}</b><span>Paling Baik</span></div>
      </div>
    </div>
  </main>;
}

export function JournalingLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const active = location.pathname.includes("/koleksi") ? "collections" : location.pathname.includes("/sampah") ? "trash" : "journal";
  return <div className={`sc-journal-shell ${active}`}>
    <aside className="sc-journal-sidebar">
      <Link to="/self-care" className="sc-journal-brand" aria-label="Self Care"><Logo className="!text-xl" /></Link>
      <h1>Journaling</h1>
      <nav>
        <NavLink end to="/self-care/journaling" className={({isActive})=>isActive?"active":""}><I name="book"/> Jurnal</NavLink>
        <NavLink to="/self-care/journaling/koleksi" className={({isActive})=>isActive?"active":""}><I name="folder"/> Koleksi</NavLink>
        <NavLink to="/self-care/journaling/sampah" className={({isActive})=>isActive?"active":""}><I name="trash"/> Sampah</NavLink>
      </nav>
      <Link to="/self-care" className="sc-sidebar-back"><I name="back" size={18}/> Kembali</Link>
    </aside>
    <div className="sc-journal-main"><Outlet/></div>
    <aside className="sc-journal-right">
      <div className="sc-promo"><strong>Butuh tempat untuk berbagi?</strong><p>Berbagi cerita dan terhubung dengan orang yang memahami.</p><Link to="/peer-support">› &nbsp; Peer Support</Link></div>
      <div className="sc-promo"><strong>Merasa butuh bantuan lebih lanjut?</strong><p>Dapatkan dukungan dari profesional yang sesuai dengan kebutuhanmu.</p><Link to="/professional-help">› &nbsp; Professional Help</Link></div>
    </aside>
  </div>;
}

function JournalToolbar({ query, setQuery, button, onClick, notice }) {
  return <div className="sc-journal-toolbar"><div className="sc-search"><input placeholder="Cari..." data-testid="journal-search" value={query} onChange={e=>setQuery(e.target.value)}/><I name="search" size={22}/></div><button className="sc-toolbar-btn" onClick={onClick} data-testid="journal-toolbar-action"><I name="plus"/> {button}</button>{notice&&<div className="sc-trash-notice"><I name="info"/> {notice}</div>}</div>;
}
function JournalModal({ onClose, onSave, collections, initial }) {
  const [content,setContent]=useState(initial?.content||"");
  const [title,setTitle]=useState(initial?.title||"");
  const [collectionId,setCollectionId]=useState(initial?.collectionId||"");
  const [saving,setSaving]=useState(false);
  const submit=async()=>{ if(!content.trim()||saving) return; setSaving(true); const ok=await onSave({title:title.trim() || content.trim().split(/[.!?\n]/)[0].slice(0,36) || "Jurnal Tanpa Judul",content:content.trim(),collectionId:collectionId?Number(collectionId):null}); if(!ok) setSaving(false); };
  return <div className="sc-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="sc-write-modal">
    <div className="sc-modal-head"><h2>{initial?"Edit jurnalmu":"Tulis jurnalmu di sini"}</h2><button onClick={onClose}><I name="close" size={25}/></button></div>
    <div className="sc-private-note"><I name="lock" size={27}/> Hanya kamu yang dapat melihat ceritamu sendiri</div>
    <div className="sc-write-fields"><input placeholder="Judul (opsional)" maxLength={120} value={title} onChange={e=>setTitle(e.target.value)} data-testid="journal-title-input"/><select value={collectionId} onChange={e=>setCollectionId(e.target.value)} data-testid="journal-collection-select"><option value="">Tanpa koleksi</option>{collections.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    <textarea maxLength={500} placeholder="Tulis ceritamu di sini..." value={content} onChange={e=>setContent(e.target.value)} data-testid="journal-content-input" autoFocus/>
    <div className="sc-write-meta"><span className="sc-private-caption">Jurnal ini hanya dapat dilihat olehmu</span><span>{content.length}/500</span></div>
    <button className="sc-upload-btn" disabled={!content.trim()||saving} onClick={submit} data-testid="journal-save"><I name="upload" size={24}/> {saving?"Menyimpan...":initial?"Simpan perubahan":"Unggah"}</button>
  </div></div>;
}
function CollectionModal({onClose,onSave,initial}) {
 const [name,setName]=useState(initial?.name||""); const [description,setDescription]=useState(initial?.description||"");
 return <div className="sc-modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="sc-small-modal" data-testid="collection-modal"><div className="sc-modal-head"><h2>{initial?"Ubah Koleksi":"Buat Koleksi Baru"}</h2><button onClick={onClose}><I name="close"/></button></div><label>Nama koleksi</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="Contoh: Catatan Harian"/><label>Deskripsi</label><textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Ceritakan isi koleksi ini..."/><button className="sc-toolbar-btn" disabled={!name.trim()} onClick={()=>onSave(name.trim(),description.trim())} data-testid="collection-save"><I name="plus"/> {initial?"Simpan":"Buat Koleksi"}</button></div></div>;
}
function ConfirmModal({title,children,confirmLabel,onClose,onConfirm,note="Catatan akan otomatis terhapus setelah 30 hari."}) {
 return <div className="sc-modal-backdrop"><div className="sc-confirm-modal" data-testid="confirm-modal"><div className="sc-confirm-icon"><I name="lock" size={30}/></div><button className="sc-confirm-close" onClick={onClose}><I name="close"/></button><h2>{title}</h2><p>{children}</p>{note&&<div className="sc-confirm-note"><I name="info"/> {note}</div>}<div className="sc-confirm-actions"><button onClick={onClose}>Batal</button><button onClick={onConfirm} data-testid="confirm-modal-ok"><I name="trash"/> {confirmLabel}</button></div></div></div>;
}
function DotsMenu({items}) {
 const [open,setOpen]=useState(false);
 return <div className="sc-dots-wrap"><button className="sc-dots" onClick={()=>setOpen(!open)} aria-label="Menu lainnya"><I name="more" size={25}/></button>{open&&<div className="sc-dots-menu">{items.map((item,i)=><button key={i} onClick={()=>{setOpen(false);item.onClick();}}>{item.label}</button>)}</div>}</div>;
}
export function JournalingPage() {
 const { items: journals, setItems: setJournals, loading, error, setError, reload } = useApiList("/journals");
 const { items: collections } = useApiList("/collections");
 const [query,setQuery]=useState(""); const [modal,setModal]=useState(false);
 const [editing,setEditing]=useState(null);
 const visible=journals.filter(j=>!j.deletedAt&&`${j.title} ${j.content}`.toLowerCase().includes(query.toLowerCase()));
 const save=async(data)=>{ try { if(editing){ const updated=await api(`/journals/${editing.id}`,{method:"PATCH",body:data}); setJournals(prev=>prev.map(j=>j.id===editing.id?updated:j)); } else { const created=await api("/journals",{method:"POST",body:data}); setJournals(prev=>[created,...prev]); } setModal(false); setEditing(null); return true; } catch(e){ setError(e.message); return false; } };
 const remove=(id)=>{ setJournals(prev=>prev.map(j=>j.id===id?{...j,deletedAt:new Date().toISOString()}:j)); api(`/journals/${id}`,{method:"PATCH",body:{trashed:true}}).catch(e=>{setError(e.message);reload();}); };
 const colName=(id)=>collections.find(c=>c.id===id)?.name;
 return <><JournalToolbar query={query} setQuery={setQuery} button="Tambah Jurnal" onClick={()=>{setEditing(null);setModal(true);}}/><ErrorNote error={error} onRetry={reload}/>{loading?<SkeletonList/>:<div className="sc-journal-list">{visible.map((j,i)=><article className="sc-journal-card animate-fade-up" style={{animationDelay:`${Math.min(i,8)*40}ms`}} key={j.id} data-testid={`journal-card-${j.id}`}><DotsMenu items={[{label:"Edit jurnal",onClick:()=>{setEditing(j);setModal(true);}},{label:"Pindahkan ke sampah",onClick:()=>remove(j.id)}]}/><h2>{j.title}</h2><p>{j.content}</p><div className="sc-journal-meta"><span>{fmtDate(j.createdAt)}</span>{colName(j.collectionId)&&<span className="sc-journal-tag"><I name="folder" size={12}/> {colName(j.collectionId)}</span>}</div></article>)}{!visible.length&&<div className="sc-empty">{query?"Tidak ada jurnal yang cocok.":"Belum ada jurnal. Mulai tulis ceritamu hari ini."}</div>}</div>}{modal&&<JournalModal initial={editing} collections={collections} onClose={()=>{setModal(false);setEditing(null);}} onSave={save}/>}</>;
}
export function CollectionsPage() {
 const { items: journals } = useApiList("/journals");
 const { items: collections, setItems: setCollections, loading, error, setError, reload } = useApiList("/collections");
 const [query,setQuery]=useState(""); const [modal,setModal]=useState(false);
 const [renaming,setRenaming]=useState(null); const [deleting,setDeleting]=useState(null);
 const visible=collections.filter(c=>`${c.name} ${c.description}`.toLowerCase().includes(query.toLowerCase()));
 const create=async(name,description)=>{ try { const c=await api("/collections",{method:"POST",body:{name,description}}); setCollections(prev=>[...prev,c]); setModal(false); } catch(e){ setError(e.message); } };
 const rename=async(name,description)=>{ const c=renaming; setRenaming(null); try { const u=await api(`/collections/${c.id}`,{method:"PATCH",body:{name,description}}); setCollections(prev=>prev.map(x=>x.id===c.id?u:x)); } catch(e){ setError(e.message); } };
 const deleteCollection=async()=>{ const c=deleting; setDeleting(null); try { await api(`/collections/${c.id}`,{method:"DELETE"}); setCollections(prev=>prev.filter(x=>x.id!==c.id)); } catch(e){ setError(e.message); } };
 return <><JournalToolbar query={query} setQuery={setQuery} button="Koleksi Baru" onClick={()=>setModal(true)}/><ErrorNote error={error} onRetry={reload}/>{loading?<SkeletonList/>:<div className="sc-collection-list">{visible.map((c,i)=><article className="sc-collection-card animate-fade-up" style={{animationDelay:`${Math.min(i,8)*40}ms`}} key={c.id} data-testid={`collection-card-${c.id}`}><I name="folder" size={25}/><DotsMenu items={[{label:"Ubah koleksi",onClick:()=>setRenaming(c)},{label:"Hapus koleksi",onClick:()=>setDeleting(c)}]}/><div className="sc-collection-body"><h2>{c.name}</h2><p>{c.description}</p><span>{journals.filter(j=>!j.deletedAt&&j.collectionId===c.id).length} Jurnal</span><small>Diperbarui {timeAgo(c.lastViewed)}</small></div></article>)}{!visible.length&&<div className="sc-empty">{query?"Belum ada koleksi yang cocok.":"Belum ada koleksi. Buat koleksi pertamamu."}</div>}</div>}{modal&&<CollectionModal onClose={()=>setModal(false)} onSave={create}/>}{renaming&&<CollectionModal initial={renaming} onClose={()=>setRenaming(null)} onSave={rename}/>}{deleting&&<ConfirmModal title={`Hapus koleksi "${deleting.name}"?`} note="" confirmLabel="Ya, Hapus" onClose={()=>setDeleting(null)} onConfirm={deleteCollection}>Jurnal di dalam koleksi ini tidak akan ikut terhapus.</ConfirmModal>}</>;
}
export function TrashPage() {
 const { items: journals, setItems: setJournals, loading, error, setError, reload } = useApiList("/journals");
 const [query,setQuery]=useState(""); const [confirm,setConfirm]=useState(false);
 const deleted=journals.filter(j=>j.deletedAt&&`${j.title} ${j.content}`.toLowerCase().includes(query.toLowerCase()));
 const run=(promise)=>promise.catch(e=>{setError(e.message);reload();});
 const restore=(id)=>{ setJournals(prev=>prev.map(j=>j.id===id?{...j,deletedAt:null}:j)); run(api(`/journals/${id}`,{method:"PATCH",body:{trashed:false}})); };
 const permanent=(id)=>{ setJournals(prev=>prev.filter(j=>j.id!==id)); run(api(`/journals/${id}`,{method:"DELETE"})); };
 const empty=()=>{ setJournals(prev=>prev.filter(j=>!j.deletedAt)); setConfirm(false); run(api("/journals/trash",{method:"DELETE"})); };
 const age=(d)=>Math.max(0,Math.floor((Date.now()-new Date(d).getTime())/86400000));
 return <><JournalToolbar query={query} setQuery={setQuery} button="Kosongkan Sampah" onClick={()=>deleted.length&&setConfirm(true)} notice={deleted.length?"Catatan yang dihapus dapat dipulihkan sewaktu-waktu sebelum batas waktu berakhir.":"Tidak ada sampah"}/><ErrorNote error={error} onRetry={reload}/>{loading?<SkeletonList/>:<div className="sc-journal-list">{deleted.map(j=><article className="sc-trash-card animate-fade-up" key={j.id} data-testid={`trash-card-${j.id}`}><div className="sc-trash-age"><I name="info" size={15}/> Dihapus {age(j.deletedAt)?`${age(j.deletedAt)} hari lalu`:"hari ini"} - Tersisa {Math.max(0,30-age(j.deletedAt))} hari</div><DotsMenu items={[{label:"Pulihkan",onClick:()=>restore(j.id)},{label:"Hapus permanen",onClick:()=>permanent(j.id)}]}/><h2>{j.title}</h2><p>{j.content}</p><div className="sc-trash-actions"><button onClick={()=>restore(j.id)} data-testid={`trash-restore-${j.id}`}><I name="restore"/> Pulihkan</button><button onClick={()=>permanent(j.id)} data-testid={`trash-delete-${j.id}`}><I name="trash"/> Hapus permanen</button></div></article>)}{!deleted.length&&<div className="sc-empty">Tidak ada sampah</div>}</div>}{confirm&&<ConfirmModal title="Kosongkan Sampah?" onClose={()=>setConfirm(false)} onConfirm={empty} confirmLabel="Ya, Kosongkan Semua">Semua {deleted.length} catatan jurnal di dalam sampah akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan atau dipulihkan kembali.</ConfirmModal>}</>;
}
