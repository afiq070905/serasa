import { loadJSON } from "./storage";

const BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
export const TOKEN_KEY = "serasa:token";
export const SESSION_KEY = "serasa:user";

export const getToken = () => {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
};

export function clearSession() {
  try {
    [TOKEN_KEY, SESSION_KEY, "serasa:answers"].forEach((k) => localStorage.removeItem(k));
  } catch {
    // abaikan
  }
}

// Pemanggil API SERASA. Melempar Error dengan pesan ramah, plus status/field/code dari server.
export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, {
      method,
      headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Tidak dapat terhubung ke server SERASA. Pastikan backend sedang berjalan.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token && loadJSON(SESSION_KEY, null)) {
      clearSession();
      window.location.assign("/masuk");
    }
    throw Object.assign(new Error(data.message || "Terjadi kesalahan. Coba lagi ya."), { status: res.status, field: data.field, code: data.code });
  }
  return data.data !== undefined ? data.data : data;
}
