import pool from "../config/db.js";
import { TESTS, listTests, publicTest, scoreTest, interpretation } from "../data/assessments.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";
import { PRO_COLUMNS } from "./catalogController.js";

async function recommend(test, level) {
  const info = interpretation(test, level);
  const result = await pool.query(
    `SELECT ${PRO_COLUMNS} FROM professionals p LEFT JOIN facilities f ON f.id = p.facility_id
     WHERE p.is_active AND p.role = ANY($1) AND ($2 = ANY(p.specialties) OR $2 = 'general')
     ORDER BY array_position($1, p.role::text), ($2 = ANY(p.specialties)) DESC, p.rating DESC
     LIMIT 4`,
    [info.recommendedRoles, test.domain]
  );
  return { ...info, professionals: result.rows };
}

const shape = (row) => {
  const test = TESTS[row.test_key];
  return {
    id: row.id, testKey: row.test_key, testName: test?.name || row.test_key, instrument: test?.instrument,
    score: row.score, maxScore: row.max_score, level: row.level, label: row.severity_label,
    riskFlag: row.risk_flag, createdAt: row.created_at,
  };
};

export const getTests = (_req, res) => ok(res, listTests());

export const getTest = (req, res) => {
  const test = TESTS[req.params.key];
  if (!test) return fail(res, 404, "Tes tidak ditemukan.");
  return ok(res, publicTest(test));
};

export const submitAssessment = asyncHandler(async (req, res) => {
  const test = TESTS[req.body.testKey];
  if (!test) return fail(res, 400, "Jenis tes tidak valid.");
  const answers = Array.isArray(req.body.answers) ? req.body.answers.map(Number) : null;
  const scored = scoreTest(test, answers);
  if (!scored) return fail(res, 400, `Jawab semua ${test.questions.length} pertanyaan terlebih dahulu.`);

  const inserted = await pool.query(
    `INSERT INTO assessments (user_id, test_key, answers, score, max_score, level, severity_label, risk_flag)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
    [req.user.id, test.key, answers, scored.score, scored.maxScore, scored.level, scored.label, scored.riskFlag]
  );
  return ok(res, { ...shape(inserted.rows[0]), recommendation: await recommend(test, scored.level) }, "Hasil tes tersimpan.", 201);
});

export const listAssessments = asyncHandler(async (req, res) => {
  const result = await pool.query("SELECT * FROM assessments WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50", [req.user.id]);
  return ok(res, result.rows.map(shape));
});

export const getAssessment = asyncHandler(async (req, res) => {
  const result = await pool.query("SELECT * FROM assessments WHERE id = $1 AND user_id = $2", [toId(req.params.id), req.user.id]);
  const row = result.rows[0];
  if (!row) return fail(res, 404, "Hasil tes tidak ditemukan.");
  return ok(res, { ...shape(row), recommendation: await recommend(TESTS[row.test_key], row.level) });
});
