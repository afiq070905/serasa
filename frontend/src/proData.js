const about = (name) => [
  name + " menyediakan layanan kesehatan mental yang berfokus pada kebutuhan dan kondisi setiap individu.",
  "Dengan dukungan tenaga profesional, mereka membantu pasien memahami kondisi yang dihadapi dan menentukan bentuk perawatan yang sesuai dengan kebutuhan serta tujuan pemulihan mereka.",
  "Layanan kesehatan mental yang tersedia mencakup konsultasi psikiatri, asesmen kondisi psikologis, serta pendampingan dan rujukan untuk perawatan lanjutan.",
];

// Kontak resmi fasilitas belum diberikan. Jangan tampilkan nomor atau alamat contoh
// sebagai kontak aktif; Admin dapat melengkapi data ini setelah memperoleh informasi resmi.
const contact = { phone: "", email: "", website: "", address: "" };

const short = "Providing mental health services and offers practical workplace solutions.";

// proIds mengacu ke id di `professionals` pada data.js
export const facilities = [
  {
    id: "victoria",
    name: "Victoria Hospital",
    short,
    lat: 1.05,
    lng: 104.02,
    proIds: [1, 2, 7],
    image: "/images/fac-victoria.jpg",
    logo: "/images/fac-victoria-logo.png",
    about: about("Victoria Hospital"),
    ...contact,
  },
  {
    id: "alberta",
    name: "Alberta Health",
    short,
    lat: 1.13,
    lng: 104.13,
    proIds: [3, 5, 8],
    image: "/images/fac-alberta.jpg",
    logo: "/images/fac-alberta-logo.png",
    about: about("Alberta Health"),
    ...contact,
  },
  {
    id: "rochester",
    name: "Rochester Hospital",
    short,
    lat: 1.08,
    lng: 103.95,
    proIds: [4, 6],
    image: "/images/fac-rochester.jpg",
    logo: "/images/fac-rochester-logo.png",
    about: about("Rochester Hospital"),
    ...contact,
  },
];

export const referralSteps = [
  "Pilih fasilitas kesehatan yang ingin kamu hubungi.",
  "Daftar melalui call center resmi fasilitas, atau datang langsung ke bagian pendaftaran di lokasi.",
  "Tanyakan persyaratan, jadwal, biaya, dan dokumen yang perlu disiapkan kepada petugas fasilitas.",
  "Ikuti arahan petugas fasilitas untuk proses pendaftaran dan konsultasi berikutnya.",
];