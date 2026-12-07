import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-brand-900 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <Logo />
        <p className="mt-3 max-w-xs text-xs leading-relaxed text-white/80">
          Ruang untuk memahami diri, menemukan dukungan, dan merasa tidak sendirian dalam perjalananmu.
        </p>
        <div className="mt-4 flex gap-4 text-xs font-semibold text-white/80">
          {["Facebook", "Instagram", "X", "LinkedIn", "YouTube"].map((s) => <a key={s} href="#" aria-label={s} className="hover:text-white">{s[0]}</a>)}
        </div>
        <p className="mt-8 border-t border-white/20 pt-4 text-xs text-white/80">© 2026 Serasa. All rights reserved</p>
      </div>
    </footer>
  );
}
