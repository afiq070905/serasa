
import pool from "../config/db.js";

const allowedGenders = ["Perempuan", "Laki-laki"];

const allowedStatuses = [
  "Mahasiswa",
  "Pekerja",
  "Kuliah sambil bekerja",
  "Tidak menjawab"
];

const allowedFeelings = [
  "Stres & kewalahan",
  "Sulit tidur & mudah lelah",
  "Overthinking",
  "Ingin memahami perasaan diri",
  "Kesepian & butuh teman",
  "Butuh bantuan profesional"
];

// Menyimpan atau memperbarui onboarding pengguna
export const saveOnboarding = async (req, res) => {
  try {
    const { age, gender, status, feelings } = req.body;
    const userId = req.user.id;

    // Validasi umur
    const parsedAge = Number(age);

    if (
      !Number.isInteger(parsedAge) ||
      parsedAge < 10 ||
      parsedAge > 99
    ) {
      return res.status(400).json({
        success: false,
        message: "Umur harus berupa angka antara 10–99 tahun."
      });
    }

    // Validasi gender
    if (!allowedGenders.includes(gender)) {
      return res.status(400).json({
        success: false,
        message: "Pilihan gender tidak valid."
      });
    }

    // Validasi status
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Pilihan aktivitas tidak valid."
      });
    }

    // Validasi perasaan
    if (
      !Array.isArray(feelings) ||
      feelings.length === 0 ||
      !feelings.every((feeling) =>
        allowedFeelings.includes(feeling)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Pilih minimal satu perasaan yang tersedia."
      });
    }

    // Simpan atau perbarui data onboarding
    const result = await pool.query(
      `INSERT INTO onboarding
        (user_id, age, gender, status, feelings, is_completed)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       ON CONFLICT (user_id)
       DO UPDATE SET
         age = EXCLUDED.age,
         gender = EXCLUDED.gender,
         status = EXCLUDED.status,
         feelings = EXCLUDED.feelings,
         is_completed = TRUE,
         updated_at = NOW()
       RETURNING id, user_id, age, gender, status, feelings, is_completed`,
      [userId, parsedAge, gender, status, feelings]
    );

    return res.status(200).json({
      success: true,
      message: "Onboarding berhasil disimpan.",
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Save onboarding error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat menyimpan onboarding."
    });
  }
};

// Mengambil data onboarding pengguna yang sedang login
export const getOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT id, user_id, age, gender, status, feelings,
              is_completed, created_at, updated_at
       FROM onboarding
       WHERE user_id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(200).json({ success: true, data: null });
    }

    return res.status(200).json({
      success: true,
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Get onboarding error:", error);

    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat mengambil onboarding."
    });
  }
};
