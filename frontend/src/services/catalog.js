import { useEffect, useState } from "react";
import { api } from "./api";
import { professionals as fallbackPros } from "../data";
import { facilities as fallbackFacilities } from "../proData";

export const ROLE_LABEL = { Counselor: "Konselor", Psychologist: "Psikolog Klinis", Psychiatrist: "Psikiater" };

let cache = null;
let cacheTime = 0;
const CACHE_TTL = 15_000;
const fallback = { professionals: fallbackPros, facilities: fallbackFacilities, fromServer: false };

export function invalidateCatalog() {
  cache = null;
  cacheTime = 0;
}

async function loadCatalog({ force = false } = {}) {
  if (force) invalidateCatalog();
  if (cache && Date.now() - cacheTime < CACHE_TTL) return cache;

  cache = Promise.all([api("/professionals"), api("/facilities")])
    .then(([professionals, facilities]) => {
      const catalog = {
        professionals: Array.isArray(professionals) ? professionals : [],
        facilities: Array.isArray(facilities) ? facilities : [],
        fromServer: true,
      };
      cacheTime = Date.now();
      return catalog;
    })
    .catch(() => {
      // Jangan simpan fallback sebagai cache permanen: API akan dicoba lagi saat halaman dibuka.
      invalidateCatalog();
      return fallback;
    });
  return cache;
}

// Katalog dari database; fallback lokal hanya dipakai ketika API tidak tersedia.
export default function useCatalog() {
  const [catalog, setCatalog] = useState({ ...fallback, ready: false });
  useEffect(() => {
    let alive = true;
    loadCatalog().then((result) => {
      if (alive) setCatalog({ ...result, ready: true });
    });
    return () => { alive = false; };
  }, []);
  return catalog;
}
