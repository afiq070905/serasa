import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { loadJSON, saveJSON } from "../services/storage";

export const RECENT_KEY = "serasa:recent";

export const FEATURES = [
  { prefix: "/self-care/mood-tracker", title: "Mood Tracker", tone: "bg-blush" },
  { prefix: "/self-care/journaling", title: "Journaling", tone: "bg-blush" },
  { prefix: "/self-care/suara-relaksasi", title: "Suara Relaksasi", tone: "bg-lilac" },
  { prefix: "/tes-mental", title: "Tes Kesehatan Mental", tone: "bg-brand-50" },
  { prefix: "/peer-support", title: "Peer Support", tone: "bg-lilac" },
  { prefix: "/professional-help", title: "Professional Help", tone: "bg-brand-50" },
];

// Mencatat fitur yang terakhir dibuka untuk kartu "Lanjutkan perjalananmu" di dashboard
export default function VisitTracker() {
  const { pathname } = useLocation();
  useEffect(() => {
    const feature = FEATURES.find((f) => pathname.startsWith(f.prefix));
    if (feature) saveJSON(RECENT_KEY, { ...loadJSON(RECENT_KEY, {}), [feature.prefix]: Date.now() });
  }, [pathname]);
  return null;
}
