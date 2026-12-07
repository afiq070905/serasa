import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { api } from "../services/api";
import { googleLogin, homeFor } from "../services/auth";

// Login Google (Google Identity Services). Client ID diatur di backend/.env -> GOOGLE_CLIENT_ID.
// REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
export default function GoogleButton({ destination }) {
  const navigate = useNavigate();
  const [clientId, setClientId] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/auth/google/config").then((c) => setClientId(c.clientId)).catch(() => setClientId("")); }, []);

  if (clientId === null) return <div className="serasa-google-button opacity-60" aria-hidden="true"><span className="serasa-google-mark">G</span>Memuat...</div>;
  if (!clientId) return (
    <button type="button" disabled className="serasa-google-button cursor-not-allowed opacity-60" title="Isi GOOGLE_CLIENT_ID di backend/.env untuk mengaktifkan" data-testid="google-login-disabled">
      <span className="serasa-google-mark" aria-hidden="true">G</span> Login Google belum diaktifkan
    </button>
  );

  const onSuccess = async ({ credential }) => {
    const r = await googleLogin(credential);
    if (!r.ok) return setError(r.error);
    navigate(r.user.role === "user" ? destination || "/dashboard" : homeFor(r.user), { replace: true });
  };

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <div className="flex flex-col items-center gap-2" data-testid="google-login">
        <GoogleLogin onSuccess={onSuccess} onError={() => setError("Login Google dibatalkan atau gagal.")} text="continue_with" shape="pill" width="320" locale="id" />
        {error && <p role="alert" className="serasa-auth-alert w-full">{error}</p>}
      </div>
    </GoogleOAuthProvider>
  );
}
