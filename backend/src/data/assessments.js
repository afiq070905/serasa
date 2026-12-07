// Instrumen skrining yang sudah tervalidasi secara klinis (versi Bahasa Indonesia).
// Hasil skrining BUKAN diagnosis; diagnosis hanya oleh tenaga profesional.

const FREQ_2W = ["Tidak sama sekali", "Beberapa hari", "Lebih dari separuh waktu", "Hampir setiap hari"];
const FREQ_1M = ["Tidak pernah", "Hampir tidak pernah", "Kadang-kadang", "Cukup sering", "Sangat sering"];
const YES_NO = ["Tidak", "Ya"];

const opts = (labels) => labels.map((label, value) => ({ label, value }));

export const TESTS = {
  phq9: {
    key: "phq9",
    name: "Tes Depresi",
    instrument: "PHQ-9 (Patient Health Questionnaire-9)",
    domain: "depression",
    topic: "Depresi",
    duration: "± 3 menit",
    description: "Kenali gejala depresi seperti kehilangan minat, sedih berkepanjangan, dan mudah lelah.",
    prompt: "Selama 2 minggu terakhir, seberapa sering kamu terganggu oleh hal berikut?",
    color: "lilac",
    riskItem: 8,
    questions: [
      "Kurang tertarik atau bergairah dalam melakukan apa pun",
      "Merasa murung, sedih, atau putus asa",
      "Sulit tidur, mudah terbangun, atau malah terlalu banyak tidur",
      "Merasa lelah atau kurang bertenaga",
      "Kurang nafsu makan atau justru makan berlebihan",
      "Merasa buruk tentang diri sendiri, merasa gagal, atau telah mengecewakan diri sendiri maupun keluarga",
      "Sulit berkonsentrasi, misalnya saat membaca, belajar, atau menonton",
      "Bergerak atau berbicara sangat lambat sampai orang lain memperhatikan, atau sebaliknya sangat gelisah",
      "Muncul pikiran bahwa lebih baik mati atau ingin melukai diri sendiri dengan cara apa pun",
    ].map((text) => ({ text, options: opts(FREQ_2W) })),
    bands: [
      { max: 4, level: 0, label: "Minimal" },
      { max: 9, level: 1, label: "Ringan" },
      { max: 14, level: 2, label: "Sedang" },
      { max: 19, level: 3, label: "Cukup Berat" },
      { max: 27, level: 3, label: "Berat" },
    ],
  },
  gad7: {
    key: "gad7",
    name: "Tes Kecemasan",
    instrument: "GAD-7 (Generalized Anxiety Disorder-7)",
    domain: "anxiety",
    topic: "Kecemasan",
    duration: "± 2 menit",
    description: "Cek seberapa besar rasa cemas, khawatir berlebihan, dan overthinking memengaruhi harimu.",
    prompt: "Selama 2 minggu terakhir, seberapa sering kamu terganggu oleh hal berikut?",
    color: "brand",
    questions: [
      "Merasa gugup, cemas, atau tegang",
      "Tidak mampu menghentikan atau mengendalikan rasa khawatir",
      "Terlalu mengkhawatirkan berbagai hal",
      "Sulit untuk merasa santai",
      "Sangat gelisah sehingga sulit untuk duduk diam",
      "Mudah kesal atau mudah tersinggung",
      "Merasa takut seolah-olah sesuatu yang buruk akan terjadi",
    ].map((text) => ({ text, options: opts(FREQ_2W) })),
    bands: [
      { max: 4, level: 0, label: "Minimal" },
      { max: 9, level: 1, label: "Ringan" },
      { max: 14, level: 2, label: "Sedang" },
      { max: 21, level: 3, label: "Berat" },
    ],
  },
  pss10: {
    key: "pss10",
    name: "Tes Tingkat Stres",
    instrument: "PSS-10 (Perceived Stress Scale)",
    domain: "stress",
    topic: "Stres",
    duration: "± 3 menit",
    description: "Ukur seberapa berat tekanan kuliah, kerja, dan kehidupan sehari-hari yang kamu rasakan.",
    prompt: "Dalam 1 bulan terakhir, seberapa sering kamu...",
    color: "blush",
    reverse: [3, 4, 6, 7],
    questions: [
      "merasa kesal karena sesuatu yang terjadi secara tak terduga?",
      "merasa tidak mampu mengendalikan hal-hal penting dalam hidupmu?",
      "merasa gugup dan stres?",
      "merasa yakin dengan kemampuanmu untuk menangani masalah pribadi?",
      "merasa segala sesuatu berjalan sesuai keinginanmu?",
      "merasa tidak mampu mengatasi semua hal yang harus kamu lakukan?",
      "mampu mengendalikan rasa kesal dalam hidupmu?",
      "merasa kamu menguasai keadaan?",
      "marah karena hal-hal yang terjadi di luar kendalimu?",
      "merasa kesulitan menumpuk begitu tinggi sehingga kamu tidak mampu mengatasinya?",
    ].map((text) => ({ text, options: opts(FREQ_1M) })),
    bands: [
      { max: 13, level: 0, label: "Stres Rendah" },
      { max: 26, level: 2, label: "Stres Sedang" },
      { max: 40, level: 3, label: "Stres Tinggi" },
    ],
  },
  isi: {
    key: "isi",
    name: "Tes Kualitas Tidur",
    instrument: "ISI (Insomnia Severity Index)",
    domain: "sleep",
    topic: "Gangguan Tidur",
    duration: "± 2 menit",
    description: "Sering begadang tanpa sengaja atau susah tidur? Cek tingkat insomnia kamu di sini.",
    prompt: "Nilai masalah tidurmu dalam 2 minggu terakhir.",
    color: "lilac",
    questions: [
      { text: "Kesulitan untuk mulai tertidur", options: opts(["Tidak ada", "Ringan", "Sedang", "Berat", "Sangat berat"]) },
      { text: "Kesulitan mempertahankan tidur (sering terbangun)", options: opts(["Tidak ada", "Ringan", "Sedang", "Berat", "Sangat berat"]) },
      { text: "Bangun terlalu pagi dan sulit tidur kembali", options: opts(["Tidak ada", "Ringan", "Sedang", "Berat", "Sangat berat"]) },
      { text: "Seberapa puas kamu dengan pola tidurmu saat ini?", options: opts(["Sangat puas", "Puas", "Biasa saja", "Tidak puas", "Sangat tidak puas"]) },
      { text: "Seberapa terlihat oleh orang lain bahwa masalah tidurmu mengganggu kualitas hidupmu?", options: opts(["Tidak terlihat", "Sedikit", "Cukup", "Banyak", "Sangat terlihat"]) },
      { text: "Seberapa khawatir atau tertekan kamu dengan masalah tidurmu?", options: opts(["Tidak sama sekali", "Sedikit", "Cukup", "Banyak", "Sangat"]) },
      { text: "Seberapa besar masalah tidur mengganggu aktivitas harianmu (lelah, konsentrasi, mood)?", options: opts(["Tidak mengganggu", "Sedikit", "Cukup", "Banyak", "Sangat mengganggu"]) },
    ],
    bands: [
      { max: 7, level: 0, label: "Tidak Ada Insomnia" },
      { max: 14, level: 1, label: "Insomnia Ringan" },
      { max: 21, level: 2, label: "Insomnia Sedang" },
      { max: 28, level: 3, label: "Insomnia Berat" },
    ],
  },
  srq20: {
    key: "srq20",
    name: "Cek Kesehatan Mental Umum",
    instrument: "SRQ-20 (Self Reporting Questionnaire - WHO, digunakan Kemenkes RI)",
    domain: "general",
    topic: "Kesehatan Mental Umum",
    duration: "± 4 menit",
    description: "Skrining menyeluruh dari WHO yang dipakai Kemenkes untuk melihat gejala mental-emosional.",
    prompt: "Dalam 30 hari terakhir, apakah kamu mengalami hal berikut?",
    color: "brand",
    riskItem: 16,
    questions: [
      "Apakah kamu sering merasa sakit kepala?",
      "Apakah kamu kehilangan nafsu makan?",
      "Apakah tidurmu tidak nyenyak?",
      "Apakah kamu mudah merasa takut?",
      "Apakah kamu merasa cemas, tegang, atau khawatir?",
      "Apakah tanganmu gemetar?",
      "Apakah pencernaanmu terganggu?",
      "Apakah kamu sulit berpikir jernih?",
      "Apakah kamu merasa tidak bahagia?",
      "Apakah kamu lebih sering menangis?",
      "Apakah kamu merasa sulit menikmati aktivitas sehari-hari?",
      "Apakah kamu kesulitan mengambil keputusan?",
      "Apakah aktivitas atau tugas sehari-harimu terbengkalai?",
      "Apakah kamu merasa tidak mampu berperan dalam kehidupan ini?",
      "Apakah kamu kehilangan minat terhadap banyak hal?",
      "Apakah kamu merasa tidak berharga?",
      "Apakah kamu mempunyai pikiran untuk mengakhiri hidup?",
      "Apakah kamu merasa lelah sepanjang waktu?",
      "Apakah kamu merasa tidak enak di perut?",
      "Apakah kamu mudah lelah?",
    ].map((text) => ({ text, options: opts(YES_NO) })),
    bands: [
      { max: 5, level: 0, label: "Tidak Terindikasi" },
      { max: 10, level: 2, label: "Terindikasi Masalah Mental Emosional" },
      { max: 20, level: 3, label: "Terindikasi Kuat" },
    ],
  },
};

const LEVEL_COPY = [
  {
    summary: "Kondisimu saat ini terlihat cukup stabil. Tetap rawat dirimu dengan kebiasaan kecil yang menenangkan.",
    advice: ["Lanjutkan check-in mood harian.", "Tulis jurnal saat pikiran terasa penuh.", "Dengarkan suara relaksasi sebelum tidur."],
  },
  {
    summary: "Ada beberapa gejala ringan yang mulai terasa. Ngobrol dengan konselor bisa membantumu memahami pemicunya lebih awal.",
    advice: ["Coba trial chat dengan konselor atau psikolog.", "Jaga jam tidur dan istirahat dari layar.", "Bagikan ceritamu di Peer Support."],
  },
  {
    summary: "Gejalamu berada di tingkat sedang dan mungkin sudah memengaruhi aktivitas harian. Kami menyarankan konsultasi dengan psikolog klinis.",
    advice: ["Konsultasikan dengan psikolog klinis dalam waktu dekat.", "Ceritakan kondisimu ke orang yang kamu percaya.", "Kurangi beban yang tidak mendesak untuk sementara."],
  },
  {
    summary: "Gejalamu cukup berat. Sangat disarankan untuk segera mendapatkan evaluasi dari psikiater atau psikolog klinis.",
    advice: ["Segera hubungi psikiater atau psikolog klinis.", "Jangan menghadapi ini sendirian, kabari orang terdekat.", "Hubungi layanan darurat bila kamu merasa tidak aman."],
  },
];

// Urutan spesialis yang disarankan per tingkat keparahan
const ROLE_PRIORITY = [
  ["Counselor", "Psychologist"],
  ["Counselor", "Psychologist"],
  ["Psychologist", "Psychiatrist", "Counselor"],
  ["Psychiatrist", "Psychologist"],
];

const ROLE_LABEL = { Counselor: "Konselor", Psychologist: "Psikolog Klinis", Psychiatrist: "Psikiater" };

export const publicTest = ({ bands, reverse, riskItem, ...test }) => ({ ...test, questionCount: test.questions.length });

export const listTests = () =>
  Object.values(TESTS).map(({ questions, bands, reverse, riskItem, ...t }) => ({ ...t, questionCount: questions.length }));

export function scoreTest(test, answers) {
  if (!Array.isArray(answers) || answers.length !== test.questions.length) return null;
  const valid = answers.every((a, i) => Number.isInteger(a) && a >= 0 && a < test.questions[i].options.length);
  if (!valid) return null;
  const top = (i) => test.questions[i].options.length - 1;
  const score = answers.reduce((sum, a, i) => sum + ((test.reverse || []).includes(i) ? top(i) - a : a), 0);
  const maxScore = test.questions.reduce((sum, _q, i) => sum + top(i), 0);
  const band = test.bands.find((b) => score <= b.max);
  const riskFlag = test.riskItem != null && answers[test.riskItem] > 0;
  return { score, maxScore, level: band.level, label: band.label, riskFlag };
}

export function interpretation(test, level) {
  const roles = ROLE_PRIORITY[level];
  return {
    ...LEVEL_COPY[level],
    recommendedRoles: roles,
    recommendedSpecialist: roles.slice(0, 2).map((r) => ROLE_LABEL[r]).join(" atau "),
    domain: test.domain,
    topic: test.topic,
  };
}
