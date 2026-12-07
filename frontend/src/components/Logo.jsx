export default function Logo({ className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 text-2xl font-semibold lowercase tracking-tight ${className}`}>
      <svg width="30" height="30" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <circle cx="16" cy="7" r="4.5" />
        <path d="M3 17c6 0 9 3 13 3s7-3 13-3c0 7-6 13-13 13S3 24 3 17z" />
      </svg>
      serasa
    </span>
  );
}
