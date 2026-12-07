import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

// Mengambil daftar data milik pengguna dari API, dengan state lokal untuk update optimistis.
export default function useApiList(path) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(() => {
    setLoading(true);
    return api(path)
      .then((data) => { setItems(data); setError(""); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [path]);

  useEffect(() => { reload(); }, [reload]);

  return { items, setItems, loading, error, setError, reload };
}
