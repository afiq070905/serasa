import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import Logo from "../../components/Logo";
import { lookupPostcode } from "../../services/location";
import { saveJSON } from "../../services/storage";

export default function LocationGate() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{5}$/.test(code)) {
      setError("Kode pos harus terdiri dari 5 angka.");
      return;
    }
    saveJSON("serasa:location", lookupPostcode(code));
    navigate("/professional-help");
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Browser kamu tidak mendukung deteksi lokasi.");
      return;
    }
    setError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        saveJSON("serasa:location", {
          code: null,
          name: "lokasimu",
          label: "Lokasi saya",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        navigate("/professional-help");
      },
      () => {
        setLocating(false);
        setError("Lokasi tidak bisa dibaca. Izinkan akses lokasi, atau masukkan kode pos.");
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="min-h-screen bg-brand-700 px-8 py-10 text-white">
      <Link to="/dashboard" aria-label="Kembali ke dashboard">
        <Logo />
      </Link>

      <form
        onSubmit={submit}
        noValidate
        className="mx-auto mt-24 flex max-w-sm animate-fade-up flex-col items-center text-center md:mt-32"
      >
        <h1 className="text-4xl font-bold">Temukan fasilitas di sekitarmu</h1>
        <p className="mt-3 text-sm leading-relaxed">
          Masukkan kode posmu untuk melihat fasilitas kesehatan mental di sekitarmu. Informasi ini hanya membantu pencarian lokasi, bukan untuk membuat booking.
        </p>

        <label htmlFor="postcode" className="sr-only">Kode Pos</label>
        <input
          id="postcode"
          inputMode="numeric"
          maxLength={5}
          value={code}
          placeholder="Kode Pos"
          autoFocus
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, ""));
            setError("");
          }}
          className="mt-8 w-full rounded-lg bg-white px-4 py-3 text-sm text-neutral-900 outline-none focus:ring-2 focus:ring-lilac"
        />
        {error && (
          <p role="alert" className="mt-2 animate-fade-up text-xs text-blush">
            {error}
          </p>
        )}

        <Button type="submit" variant="black" className="mt-5 w-full !py-3.5 !text-xs">
          Kirim
        </Button>
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="mt-4 text-xs underline underline-offset-4 disabled:opacity-60"
        >
          {locating ? "Mencari lokasimu…" : "Gunakan lokasi saya"}
        </button>
      </form>
    </div>
  );
}