import { useState } from "react";

export default function PasswordInput({ id, value, onChange, placeholder, error, autoComplete }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input data-testid={`${id}-input`} id={id} name={id} type={show ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={onChange}
        placeholder={placeholder} aria-invalid={!!error}
        className="serasa-auth-input w-full !pr-12" />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
        className="serasa-password-toggle absolute right-3 top-1/2 -translate-y-1/2">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
          {show && <path d="M4 20L20 4" />}
        </svg>
      </button>
    </div>
  );
}
