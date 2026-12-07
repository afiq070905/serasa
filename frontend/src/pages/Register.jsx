import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "../components/AuthShell";
import Button from "../components/Button";
import FormField from "../components/FormField";
import PasswordInput from "../components/PasswordInput";
import GoogleButton from "../components/GoogleButton";
import { register, saveOnboarding } from "../services/auth";

const validate = (v) => {
  const e = {};
  if (!v.username.trim()) e.username = "Username wajib diisi.";
  if (!/^\S+@\S+\.\S+$/.test(v.email)) e.email = "Masukkan alamat e-mail yang valid.";
  if (v.password.length < 8) e.password = "Password minimal 8 karakter.";
  if (v.confirm !== v.password) e.confirm = "Konfirmasi password tidak sama.";
  return e;
};

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from || "/dashboard";
  const [values, setValues] = useState({ username: "", email: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const onChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);

    if (Object.keys(found).length === 0) {
      setSubmitting(true);
      const result = await register(values);
      if (!result.ok) {
        setSubmitting(false);
        setErrors((current) => ({ ...current, [result.field || "form"]: result.error }));
        return;
      }
      if (location.state?.answers) await saveOnboarding(location.state.answers);
      navigate(destination, { replace: true });
    }
  };

  const input = (id) =>
    `serasa-auth-input w-full ${errors[id] ? "has-error" : ""}`;

  return (
    <AuthShell>
      <form onSubmit={onSubmit} noValidate className="serasa-auth-form flex flex-col gap-4">
        <div>
          <span className="serasa-auth-form-kicker">MULAI PERJALANANMU</span>
          <h1 className="serasa-auth-form-title">Buat ruang untuk dirimu.</h1>
          <p className="serasa-auth-form-description">Buat akun SERASA untuk menemukan dukungan dan merawat kesejahteraan dirimu, satu langkah kecil setiap hari.</p>
        </div>
        <FormField id="username" label="Username" error={errors.username}>
          <input data-testid="register-username" id="username" name="username" autoComplete="username" value={values.username} onChange={onChange} placeholder="Nyoman Kusuma" className={input("username")} />
        </FormField>
        <FormField id="email" label="E-mail" error={errors.email}>
          <input data-testid="register-email" id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} placeholder="nyoman@gmail.com" className={input("email")} />
        </FormField>
        <FormField id="password" label="Password" error={errors.password}>
          <PasswordInput id="password" autoComplete="new-password" value={values.password} onChange={onChange} placeholder="************" error={errors.password} />
        </FormField>
        <FormField id="confirm" label="Confirm Password" error={errors.confirm}>
          <PasswordInput id="confirm" autoComplete="new-password" value={values.confirm} onChange={onChange} placeholder="************" error={errors.confirm} />
        </FormField>
        {errors.form && <p role="alert" className="serasa-auth-alert animate-fade-up" data-testid="register-error">{errors.form}</p>}
        <Button type="submit" disabled={submitting} className="serasa-auth-submit w-full !py-3.5 disabled:opacity-70" data-testid="register-submit">{submitting ? <><span className="mt-spinner" /> Membuat akun...</> : <>Buat Akun <span aria-hidden="true">→</span></>}</Button>
        <div className="serasa-auth-divider"><span>atau daftar dengan</span></div>
        <GoogleButton destination={typeof destination === "string" ? destination : undefined} />
        <p className="serasa-auth-switch">Sudah memiliki akun? <Link to="/masuk" state={{ from: destination }}>Masuk di sini</Link></p>
      </form>
    </AuthShell>
  );
}
