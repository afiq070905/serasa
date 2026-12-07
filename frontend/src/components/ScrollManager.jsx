import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scroll ke atas saat pindah halaman, atau ke anchor (#kontak) bila ada.
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Beri kesempatan React menyelesaikan render halaman tujuan sebelum
      // mencari elemen anchor, terutama saat navigasi dari halaman lain.
      requestAnimationFrame(() => {
        const targetId = decodeURIComponent(hash.slice(1));
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
