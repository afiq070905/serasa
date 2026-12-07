# SERASA 3.0 — Ruang Aman Kesehatan Mental untuk Gen Z

Frontend: React + Vite + Tailwind CSS · Backend: Node.js + Express · Database: PostgreSQL (pgAdmin)

## Yang baru di versi ini
- **Cek Kesehatan Mental** (`/tes-mental`): 5 tes skrining yang sudah teruji secara klinis
  - PHQ-9 (depresi), GAD-7 (kecemasan), PSS-10 (stres), ISI (insomnia), SRQ-20 (WHO, dipakai Kemenkes RI)
  - Skor dihitung di server, hasil tersimpan di database, ada riwayat hasil tes
  - Rekomendasi **spesialis** (Konselor / Psikolog Klinis / Psikiater) sesuai tingkat keparahan
  - Rekomendasi **dokter dari Professional Help** yang spesialisasinya cocok, dengan tombol **Trial Chat 15 menit**
  - Kartu darurat (119 ext. 8 & 112) otomatis muncul bila ada indikasi risiko
- **Suara Relaksasi** (`/self-care/suara-relaksasi`): hujan, ombak, hutan, api unggun, angin, sungai
  - Bisa dicampur, volume per suara, preset (Tidur Nyenyak, Fokus Belajar, Redakan Cemas), timer tidur
  - Suara tetap berputar saat pindah halaman (pemutar mini di pojok kanan bawah)
  - Dibuat dengan Web Audio API, tanpa file audio dan tetap bisa dipakai offline
- **Trial Chat terhubung ke database**: sesi, pesan, timer 15 menit (divalidasi server), rating, dan sesi yang bisa dilanjutkan setelah refresh. Balasan masih berupa simulasi yang menyesuaikan topik cerita.
- **Login/Daftar memakai backend** (JWT + bcrypt). Login bisa dengan username atau e-mail.
- **Mood Tracker, Journaling, Koleksi, Sampah** sekarang tersimpan di PostgreSQL (bukan localStorage lagi)
- **Onboarding** tersimpan ke database dan tampil di dashboard
- Perbaikan & micro-interaction: status loading/error di form, skeleton loading, kalender otomatis ke bulan berjalan, pilihan koleksi saat menulis jurnal, kartu "terakhir dikunjungi" yang dinamis, saran lembut saat mood buruk, tombol `teal` yang sebelumnya tidak memiliki style, ikon yang sebelumnya hilang, dan script debug dihapus.

## Struktur
```
serasa/
├── src/, public/, index.html     # Frontend (Vite)
├── .env.example                  # VITE_API_URL
└── backend/
    ├── src/                      # Express API
    ├── database/
    │   ├── schema.sql            # Struktur tabel
    │   ├── seed.sql              # Data awal (fasilitas, 8 profesional, akun demo)
    │   └── serasa_db_full.sql    # Dump lengkap (struktur + data) untuk restore/pgAdmin
    └── .env.example
```

## Cara menjalankan

### 1. Database (pgAdmin)
1. Buka pgAdmin → klik kanan **Databases** → **Create → Database...** → nama `serasa_final_db` → Save.
2. Klik kanan `serasa_db` → **Query Tool**.
3. Pada database BARU `serasa_final_db`, buka file `backend/database/schema.sql` → Execute (F5). File ini menjalankan DROP TABLE, jadi jangan jalankan pada database lama yang berisi data penting.
4. Buka file `backend/database/seed.sql` → Execute (F5).

Opsi lain: jalankan `backend/database/serasa_db_full.sql` sekali saja di Query Tool (sudah berisi struktur + data),
atau setelah membuat database kosong, dari folder `backend` jalankan `npm run db:init` (perintah ini juga menginisialisasi ulang tabel; jangan jalankan pada database berisi data penting).

### 2. Backend
```bash
cd backend
npm install
copy .env.example .env      # Windows (Mac/Linux: cp .env.example .env)
# isi PGPASSWORD dan JWT_SECRET di .env
npm run dev
```
Cek: http://localhost:5000/api/health → `database: connected`

### 3. Frontend
```bash
npm install
copy .env.example .env      # isi VITE_API_URL=http://localhost:5000
npm run dev
```
Buka http://localhost:5173

### Akun demo
- E-mail: `demo@serasa.id` (atau username `demo`)
- Password: `Serasa123!`

## Endpoint API utama
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Daftar & masuk (mengembalikan token JWT) |
| GET | /api/auth/me | Profil pengguna yang sedang login |
| GET/POST | /api/onboarding | Jawaban onboarding |
| GET | /api/facilities, /api/professionals | Data fasilitas & profesional |
| GET | /api/assessments/tests, /api/assessments/tests/:key | Daftar & soal tes |
| POST/GET | /api/assessments, /api/assessments/:id | Kirim jawaban, riwayat, hasil + rekomendasi |
| POST/GET/PATCH | /api/trial-chats, /api/trial-chats/:id, /:id/messages, /:id/end | Trial chat 15 menit |
| GET/PUT/DELETE | /api/moods, /api/moods/:date | Mood tracker |
| CRUD | /api/journals, /api/collections, DELETE /api/journals/trash | Journaling |

## Integrasi Portal (versi final)
- **Portal Admin** sudah memanggil API backend untuk statistik, daftar/aktivasi pengguna, pembuatan dan pengubahan akun profesional, pembaruan kontak fasilitas, serta moderasi postingan. Semua endpoint `/api/admin/*` dilindungi role `admin`.
- **Portal Profesional** sudah memanggil API backend untuk profil profesional dan daftar/riwayat Trial Chat. Semua endpoint `/api/pro/*` dilindungi role `professional` dan profil profesional harus terhubung ke akun login.
- **Peer Support** sudah memakai API backend untuk feed, postingan, draft/arsip, reaksi, komentar, dan notifikasi. Data disimpan di PostgreSQL.
- Katalog fasilitas/profesional mengambil data dari API. Jika API katalog tidak tersedia, frontend masih memiliki fallback data lokal agar halaman publik tetap dapat ditampilkan; pastikan backend dan seed aktif agar data database yang digunakan.

## Catatan penting
- Hasil tes adalah **skrining awal, bukan diagnosis**.
- Trial chat adalah **simulasi** (balasan otomatis), bukan konsultasi resmi. Pendaftaran konsultasi resmi tetap melalui call center atau kunjungan langsung ke fasilitas.
- Foto profesional (`public/images/dr-*.jpg`) dan foto/logo fasilitas belum ada di proyek asli, jadi yang tampil adalah inisial atau ikon. Tambahkan file dengan nama yang sama di `public/images/`.
- Nomor call center fasilitas dapat dilengkapi melalui menu Admin → Professional Help atau tabel `facilities`.
- Gunakan database kosong `serasa_final_db` untuk inisialisasi pertama. `schema.sql` menghapus tabel lama sebelum membuat ulang; jangan jalankan ulang pada database berisi data penting.


## Trial Chat: riwayat dan notifikasi (pembaruan 7 Desember 2026)

Fitur tambahan pada pembaruan ini:
- Pengguna dapat membuka **Riwayat Trial Chat** di `/trial-chat/riwayat` dan membuka arsip pesan tiap sesi.
- Pengguna dan profesional memiliki halaman **Notifikasi Trial Chat**. Notifikasi diperbarui otomatis setiap 10 detik saat halaman terbuka.
- Notifikasi dibuat saat permintaan sesi masuk, profesional bergabung, pesan baru diterima, dan sesi diakhiri.
- Riwayat dan notifikasi dibatasi berdasarkan akun yang sedang login.

### Migrasi database yang wajib dijalankan satu kali

Karena database `serasa_db` sudah ada, **jangan jalankan ulang `schema.sql`**. Buka pgAdmin 4, pilih database `serasa_db`, buka Query Tool, lalu jalankan isi file:
`backend/database/migrations/20261207_trial_chat_notifications.sql`

Migrasi ini hanya membuat tabel notifikasi jika belum ada dan tidak menghapus data lama. Setelah berhasil, restart backend dan frontend.
