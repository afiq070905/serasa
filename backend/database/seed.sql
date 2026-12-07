-- =========================================================
-- SERASA - Data awal (fasilitas, profesional, akun demo)
-- Jalankan SETELAH schema.sql.
-- Akun demo : demo@serasa.id / Serasa123!
-- =========================================================

INSERT INTO facilities (id, name, short_desc, about, lat, lng, image, logo) VALUES
('victoria', 'Victoria Hospital', 'Layanan kesehatan mental terpadu dengan konsultasi psikiatri dan psikologi.',
  ARRAY['Victoria Hospital menyediakan layanan kesehatan mental yang berfokus pada kebutuhan dan kondisi setiap individu.',
        'Dengan dukungan tenaga profesional, mereka membantu pasien memahami kondisi yang dihadapi dan menentukan bentuk perawatan yang sesuai dengan kebutuhan serta tujuan pemulihan mereka.',
        'Layanan kesehatan mental yang tersedia mencakup konsultasi psikiatri, asesmen kondisi psikologis, serta pendampingan dan rujukan untuk perawatan lanjutan.'],
  1.050000, 104.020000, '/images/fac-victoria.jpg', '/images/fac-victoria-logo.png'),
('alberta', 'Alberta Health', 'Klinik psikologi untuk konseling, asesmen, dan pendampingan karier.',
  ARRAY['Alberta Health menyediakan layanan kesehatan mental yang berfokus pada kebutuhan dan kondisi setiap individu.',
        'Dengan dukungan tenaga profesional, mereka membantu pasien memahami kondisi yang dihadapi dan menentukan bentuk perawatan yang sesuai dengan kebutuhan serta tujuan pemulihan mereka.',
        'Layanan yang tersedia mencakup psikoterapi, asesmen psikologis, konseling karier, serta pendampingan masa transisi.'],
  1.130000, 104.130000, '/images/fac-alberta.jpg', '/images/fac-alberta-logo.png'),
('rochester', 'Rochester Hospital', 'Layanan psikiatri dan konseling dengan program pemulihan tidur.',
  ARRAY['Rochester Hospital menyediakan layanan kesehatan mental yang berfokus pada kebutuhan dan kondisi setiap individu.',
        'Dengan dukungan tenaga profesional, mereka membantu pasien memahami kondisi yang dihadapi dan menentukan bentuk perawatan yang sesuai dengan kebutuhan serta tujuan pemulihan mereka.',
        'Layanan yang tersedia mencakup konsultasi psikiatri, konseling, program gangguan tidur, serta rujukan perawatan lanjutan.'],
  1.080000, 103.950000, '/images/fac-rochester.jpg', '/images/fac-rochester-logo.png');

-- id 1-4 mengikuti data profesional bawaan SERASA
INSERT INTO professionals (id, facility_id, name, role, title, photo, topics, specialties, experience_years, rating, bio) VALUES
(1, 'victoria',  'Dr. Angga',  'Counselor',    'Konselor Kesehatan Mental', '/images/dr-angga.jpg',
  ARRAY['Anxiety','Stress','Sleeping Issues','Depression'], ARRAY['anxiety','stress','sleep','general'], 7, 4.8,
  'Mendampingi remaja dan dewasa muda mengelola stres, kecemasan, dan pola tidur yang berantakan.'),
(2, 'victoria',  'Dr. Marta',  'Psychiatrist', 'Psikiater (Sp.KJ)', '/images/dr-marta.jpg',
  ARRAY['Anxiety','Stress','Sleeping Issues','Depression'], ARRAY['depression','anxiety','sleep','general'], 12, 4.9,
  'Dokter spesialis kedokteran jiwa untuk depresi, gangguan kecemasan, dan gangguan tidur yang memerlukan evaluasi medis.'),
(3, 'alberta',   'Dr. Liam',   'Psychologist', 'Psikolog Klinis', '/images/dr-liam.jpg',
  ARRAY['Depression','Career Counseling','Life Transitions'], ARRAY['depression','stress','general'], 9, 4.7,
  'Psikolog klinis dengan pendekatan CBT untuk depresi, krisis quarter-life, dan transisi hidup.'),
(4, 'rochester', 'Dr. Lauren', 'Counselor',    'Konselor Kesehatan Mental', '/images/dr-lauren.jpg',
  ARRAY['Anxiety','Stress','Depression'], ARRAY['anxiety','stress','depression'], 6, 4.6,
  'Ruang aman untuk bercerita tentang overthinking, tekanan akademik, dan hubungan.'),
(5, 'alberta',   'Dr. Nadia Putri', 'Psychologist', 'Psikolog Klinis', '/images/dr-nadia.jpg',
  ARRAY['Anxiety','Panic Attack','Depression','Self-esteem'], ARRAY['anxiety','depression','general'], 8, 4.9,
  'Berfokus pada kecemasan, serangan panik, dan harga diri dengan pendekatan ACT dan mindfulness.'),
(6, 'rochester', 'dr. Bima Santoso', 'Psychiatrist', 'Psikiater (Sp.KJ)', '/images/dr-bima.jpg',
  ARRAY['Depression','Insomnia','Bipolar','Anxiety'], ARRAY['depression','sleep','anxiety','general'], 14, 4.8,
  'Psikiater yang menangani depresi berat, insomnia kronis, dan gangguan suasana hati.'),
(7, 'victoria',  'Dr. Sekar Ayu', 'Psychologist', 'Psikolog Klinis', '/images/dr-sekar.jpg',
  ARRAY['Burnout','Stress','Sleeping Issues'], ARRAY['stress','sleep','general'], 7, 4.7,
  'Membantu mahasiswa dan pekerja muda pulih dari burnout dan membangun kebiasaan tidur sehat.'),
(8, 'alberta',   'Dr. Raka Pratama', 'Counselor', 'Konselor Kesehatan Mental', '/images/dr-raka.jpg',
  ARRAY['Stress','Loneliness','Relationships'], ARRAY['stress','general','anxiety'], 5, 4.6,
  'Konselor untuk kesepian, masalah pertemanan, dan relasi dengan pendekatan yang santai.');
SELECT setval('professionals_id_seq', (SELECT MAX(id) FROM professionals));

-- Akun demo (password: Serasa123!)
INSERT INTO users (username, email, password_hash, role) VALUES
('demo', 'demo@serasa.id', '$2b$12$GXE6ScJYa8.mlJHonSP.VucWPb2zg6IZpLa82/4vUxXb2onQRkq2W', 'user');

INSERT INTO onboarding (user_id, age, gender, status, feelings, is_completed)
SELECT id, 21, 'Perempuan', 'Mahasiswa', ARRAY['Overthinking','Sulit tidur & mudah lelah'], TRUE FROM users WHERE email = 'demo@serasa.id';

INSERT INTO journal_collections (user_id, name, description)
SELECT id, c.name, c.description FROM users, (VALUES
  ('My Thoughts', 'Kumpulan catatan dan cerita kecil tentang apa yang aku rasakan dan pikirkan.'),
  ('Daily Journal', 'Tempat menyimpan cerita dari hari-hari yang sudah aku lewati.'),
  ('Reflections', 'Catatan tentang pengalaman dan pembelajaran yang aku dapatkan dari setiap kejadian.')
) AS c(name, description) WHERE email = 'demo@serasa.id';

INSERT INTO journals (user_id, collection_id, title, content, created_at)
SELECT u.id, (SELECT id FROM journal_collections WHERE user_id = u.id AND name = j.col), j.title, j.content, NOW() - (j.days || ' days')::interval
FROM users u, (VALUES
  ('My Thoughts', 'Pelan-Pelan Saja', 'Hari ini aku belajar bahwa nggak semua hal harus selesai sekaligus. Aku boleh istirahat dan melanjutkan lagi besok.', 1),
  ('Daily Journal', 'Hari yang Lebih Baik', 'Hari ini mungkin nggak sempurna, tapi ada beberapa hal kecil yang tetap bisa aku syukuri. Aku akan terus mencoba.', 2),
  ('Reflections', 'Menghadapi Ketakutan', 'Hari ini aku berani menghadapi salah satu ketakutanku. Ternyata, keberanian itu datang dari langkah pertama yang diambil.', 4)
) AS j(col, title, content, days) WHERE u.email = 'demo@serasa.id';

INSERT INTO mood_entries (user_id, entry_date, mood)
SELECT u.id, CURRENT_DATE - m.d, m.mood FROM users u, (VALUES (1,'baik'),(2,'lelah'),(3,'biasa'),(5,'bahagia'),(6,'baik')) AS m(d, mood)
WHERE u.email = 'demo@serasa.id';

-- Admin awal (WAJIB ganti password setelah login pertama di Portal Admin > Pengaturan)
-- admin@serasa.id / Admin123!
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@serasa.id', '$2b$12$o1hKCesr.FEj99eSwVdyseHjnvJbm0yuWjmOxyRjI87BcHKKR.I9u', 'admin');

-- Contoh akun dokter yang terhubung ke profil Dr. Angga: angga@serasa.id / Dokter123!
-- Akun dokter lain dibuat oleh admin dari Portal Admin > Profesional.
INSERT INTO users (username, email, password_hash, role) VALUES
('dr.angga', 'angga@serasa.id', '$2b$12$IOSEReg5.Pni9BFikEw6eei7Ojx236vqzo4ev7pbV2Wqs.ozlg.Dq', 'professional');
UPDATE professionals SET user_id = (SELECT id FROM users WHERE email = 'angga@serasa.id') WHERE id = 1;

-- Contoh postingan Peer Support
INSERT INTO posts (user_id, text, tags, created_at)
SELECT u.id, p.text, p.tags, NOW() - (p.mins || ' minutes')::interval FROM users u, (VALUES
  ('Ketika semua terasa berat, aku ingat untuk berhenti sejenak dan bernafas. Hidup ini bukan tentang terburu-buru.', ARRAY['Mindfulness','MentalHealth'], 60),
  ('Kadang aku merasa tidak memiliki teman yang bisa diajak berbagi, apa yang harus aku lakukan untuk mengatasi perasaan ini?', ARRAY['Loneliness','Friendship'], 30),
  ('Aku merasa tertekan dengan skripsi dan sulit menemukan motivasi. Ada yang punya tips?', ARRAY['Burnout','Motivation'], 15)
) AS p(text, tags, mins) WHERE u.email = 'demo@serasa.id';
