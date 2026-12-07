export const supportTabs = [
  { id: "peer", image: "/images/peer-support.jpg", label: "Peer Support", color: "bg-lilac", title: "Peer Support",
    desc: "Tempat untuk berbagi cerita, didengarkan, dan terhubung dengan orang lain yang mungkin sedang melalui hal serupa." },
  { id: "pro", image: "/images/professional-help.jpg", label: "Professional Help", color: "bg-brand-700 text-white", title: "Professional Help",
    desc: "Konsultasi dengan psikolog dan konselor terverifikasi untuk dukungan yang lebih terarah." },
  { id: "self", image: "/images/self-care.jpg", label: "Self Care", color: "bg-blush", title: "Self Care",
    desc: "Panduan, jurnal, dan latihan mandiri untuk merawat dirimu sehari-hari." },
];

// Data cadangan bila backend belum berjalan. Sumber utama: tabel `professionals` di PostgreSQL.
export const professionals = [
  { id: 1, chatAvailable: true, role: "Counselor", name: "Dr. Angga", facilityId: "victoria", facilityName: "Victoria Hospital", photo: "/images/dr-angga.jpg", topics: ["Anxiety", "Stress", "Sleeping Issues", "Depression"], specialties: ["anxiety", "stress", "sleep", "general"], experienceYears: 7, rating: 4.8 },
  { id: 2, role: "Psychiatrist", name: "Dr. Marta", facilityId: "victoria", facilityName: "Victoria Hospital", photo: "/images/dr-marta.jpg", topics: ["Anxiety", "Stress", "Sleeping Issues", "Depression"], specialties: ["depression", "anxiety", "sleep", "general"], experienceYears: 12, rating: 4.9 },
  { id: 3, role: "Psychologist", name: "Dr. Liam", facilityId: "alberta", facilityName: "Alberta Health", photo: "/images/dr-liam.jpg", topics: ["Depression", "Career Counseling", "Life Transitions"], specialties: ["depression", "stress", "general"], experienceYears: 9, rating: 4.7 },
  { id: 4, role: "Counselor", name: "Dr. Lauren", facilityId: "rochester", facilityName: "Rochester Hospital", photo: "/images/dr-lauren.jpg", topics: ["Anxiety", "Stress", "Depression"], specialties: ["anxiety", "stress", "depression"], experienceYears: 6, rating: 4.6 },
  { id: 5, role: "Psychologist", name: "Dr. Nadia Putri", facilityId: "alberta", facilityName: "Alberta Health", photo: "/images/dr-nadia.jpg", topics: ["Anxiety", "Panic Attack", "Depression", "Self-esteem"], specialties: ["anxiety", "depression", "general"], experienceYears: 8, rating: 4.9 },
  { id: 6, role: "Psychiatrist", name: "dr. Bima Santoso", facilityId: "rochester", facilityName: "Rochester Hospital", photo: "/images/dr-bima.jpg", topics: ["Depression", "Insomnia", "Bipolar", "Anxiety"], specialties: ["depression", "sleep", "anxiety", "general"], experienceYears: 14, rating: 4.8 },
  { id: 7, role: "Psychologist", name: "Dr. Sekar Ayu", facilityId: "victoria", facilityName: "Victoria Hospital", photo: "/images/dr-sekar.jpg", topics: ["Burnout", "Stress", "Sleeping Issues"], specialties: ["stress", "sleep", "general"], experienceYears: 7, rating: 4.7 },
  { id: 8, role: "Counselor", name: "Dr. Raka Pratama", facilityId: "alberta", facilityName: "Alberta Health", photo: "/images/dr-raka.jpg", topics: ["Stress", "Loneliness", "Relationships"], specialties: ["stress", "general", "anxiety"], experienceYears: 5, rating: 4.6 },
];

export const values = [
  { title: "Empati & Bebas Penghakiman", color: "bg-blush", icon: "lock",
    text: "Privasi penuh dan ruang percakapan yang bebas dari penghakiman, memberikan ketenangan untuk berbagi." },
  { title: "Praktisi Tersertifikasi", color: "bg-brand-700 text-white", icon: "shield",
    text: "Semua psikolog dan konselor mitra melewati tahap verifikasi kredensial ketat dan berpengalaman di bidang klinis." },
  { title: "Dukungan Menyeluruh", color: "bg-lilac", icon: "heart",
    text: "Ekosistem holistik mulai dari modul panduan self care, forum berbasis anonim, hingga konseling profesional." },
];

export const stories = [
  { color: "bg-brand-700 text-white", from: "Pengguna Professional Help",
    text: "“Aku sempat bingung harus mencari bantuan ke mana. Serasa membantuku menemukan pilihan profesional yang sesuai, jadi rasanya lebih mudah untuk mengambil langkah pertama.”" },
  { color: "bg-lilac", from: "Pengguna Peer Support",
    text: "“Kadang aku cuma butuh tempat untuk cerita tanpa takut dihakimi. Bisa berbagi cerita secara anonim membuatku merasa lebih nyaman untuk membuka diri.”" },
  { color: "bg-blush", from: "Pengguna Self-Help",
    text: "“Aku jadi lebih mudah melihat pola mood-ku dari hari ke hari. Ditambah adanya journaling, aku bisa menuangkan apa yang lagi ada di pikiran tanpa harus memendamnya sendiri.”" },
];

export const faqs = [
  { q: "Apa itu Serasa?", a: "Serasa adalah platform yang membantu kamu mengenali kebutuhan dan menemukan dukungan kesehatan mental yang sesuai: peer support, bantuan profesional, dan self care." },
  { q: "Apakah Serasa bisa mendiagnosis kondisi saya?", a: "Tidak. Tes kesehatan mental di Serasa adalah skrining awal (PHQ-9, GAD-7, PSS-10, ISI, SRQ-20). Diagnosis hanya dapat dilakukan oleh tenaga profesional yang berwenang, dan Serasa membantu kamu terhubung dengan mereka." },
  { q: "Apakah cerita atau data saya aman?", a: "Ya. Percakapan dan data pribadimu dijaga kerahasiaannya, dan kamu bisa berbagi secara anonim di ruang peer support." },
  { q: "Apa itu trial chat 15 menit?", a: "Trial chat adalah simulasi percakapan singkat untuk mengenal pengalaman berbicara dengan profesional. Konsultasi resmi tetap didaftarkan melalui call center atau datang langsung ke fasilitas." },
];
