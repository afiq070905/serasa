import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import Button from "../components/Button";
import FormField from "../components/FormField";
import PasswordInput from "../components/PasswordInput";
import GoogleButton from "../components/GoogleButton";
import { homeFor, login } from "../services/auth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from || "/dashboard";
  const [values, setValues] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (!values.identifier.trim()) found.identifier = "Username atau e-mail wajib diisi.";
    if (!values.password) found.password = "Password wajib diisi.";
    setErrors(found);

    if (Object.keys(found).length === 0) {
      setSubmitting(true);
      const result = await login(values);
      if (!result.ok) {
        setSubmitting(false);
        setErrors((current) => ({ ...current, [result.field || "form"]: result.error }));
        return;
      }
      navigate(result.user.role === "user" ? destination : homeFor(result.user), { replace: true });
    }
  };

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="serasa-auth-form flex flex-col gap-5">
        <div>
          <span className="serasa-auth-form-kicker">SELAMAT DATANG KEMBALI</span>
          <h1 className="serasa-auth-form-title">Senang melihatmu lagi.</h1>
          <p className="serasa-auth-form-description">Masuk ke akunmu dan lanjutkan perjalanan merawat diri bersama SERASA.</p>
        </div>
        <FormField id="identifier" label="Username atau E-mail" error={errors.identifier}>
          <input data-testid="login-identifier" id="identifier" name="identifier" autoComplete="username" value={values.identifier} onChange={onChange} placeholder="Nyoman Kusuma" aria-invalid={!!errors.identifier}
            className="serasa-auth-input w-full" />
        </FormField>
        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" autoComplete="current-password" value={values.password} onChange={onChange} placeholder="************" error={errors.password} />
        </FormField>
        {errors.form && <p role="alert" className="serasa-auth-alert animate-fade-up" data-testid="login-error">{errors.form}</p>}
        <Button type="submit" disabled={submitting} className="serasa-auth-submit w-full !py-3.5 disabled:opacity-70" data-testid="login-submit">{submitting ? <><span className="mt-spinner" /> Memproses...</> : <>Masuk <span aria-hidden="true">→</span></>}</Button>
        <div className="serasa-auth-divider"><span>atau masuk dengan</span></div>
        <GoogleButton destination={typeof destination === "string" ? destination : undefined} />
        <p className="serasa-auth-switch">Belum punya akun? <Link to="/daftar" state={{ from: destination }}>Buat akun sekarang</Link></p>
      </form>
    </AuthShell>
  );
}
