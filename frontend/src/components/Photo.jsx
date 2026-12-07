import { useState } from "react";

// Menampilkan foto dari /public/images. Jika file belum ada, tampil placeholder
// (atau `fallback`) sehingga halaman tidak rusak.
export default function Photo({ src, alt = "", className = "", fallback = null }) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback ?? <div className={`bg-brand-50 ${className}`} role="img" aria-label={alt} />;
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
}
