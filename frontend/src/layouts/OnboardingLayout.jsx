import { Link, Outlet } from "react-router-dom";
import Logo from "../components/Logo";

export default function OnboardingLayout() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-brand-900 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-6">
          <Link to="/" aria-label="Kembali ke beranda"><Logo /></Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10"><Outlet /></main>
    </div>
  );
}
