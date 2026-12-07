import { loadJSON, saveJSON } from "./storage";
import { api, clearSession, getToken, SESSION_KEY, TOKEN_KEY } from "./api";

export function getUser() {
  return loadJSON(SESSION_KEY, null);
}

export function isLoggedIn() {
  return !!getToken() && !!getUser();
}

export function logout() {
  clearSession();
}

function startSession({ token, user }) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch { /* abaikan */ }
  saveJSON(SESSION_KEY, { id: user.id, name: user.username, username: user.username, email: user.email, role: user.role });
}

async function authRequest(path, body) {
  try {
    const data = await api(path, { method: "POST", body });
    startSession(data);
    return { ok: true, user: data.user };
  } catch (error) {
    return { ok: false, field: error.field, error: error.message };
  }
}

export const register = ({ username, email, password }) => authRequest("/auth/register", { username, email, password });

export const login = ({ identifier, password }) => authRequest("/auth/login", { identifier, password });

// Simpan jawaban onboarding ke server (dan salinan lokal untuk tampilan cepat)
export async function saveOnboarding(answers) {
  saveJSON("serasa:answers", answers);
  if (!isLoggedIn()) return;
  try {
    await api("/onboarding", { method: "POST", body: answers });
  } catch {
    // jawaban tetap tersimpan lokal
  }
}

export const googleLogin = (credential) => authRequest("/auth/google", { credential });

export const changePassword = (currentPassword, newPassword) => api("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } });

// Halaman awal sesuai peran akun
export const homeFor = (user) => (user?.role === "admin" ? "/portal-admin" : user?.role === "professional" ? "/portal-profesional" : "/dashboard");
