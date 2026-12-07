import pool from "../config/db.js";
import { asyncHandler, fail, ok } from "../utils/http.js";

export const PRO_COLUMNS = `p.id, p.facility_id AS "facilityId", p.name, p.role, p.title, p.photo, p.topics, p.specialties,
  p.experience_years AS "experienceYears", p.rating::float AS rating, p.bio, f.name AS "facilityName", (p.user_id IS NOT NULL) AS "chatAvailable"`;

export const listFacilities = asyncHandler(async (_req, res) => {
  const result = await pool.query(
    `SELECT f.id, f.name, f.short_desc AS short, f.about, f.lat::float AS lat, f.lng::float AS lng,
            f.phone, f.email, f.website, f.address, f.image, f.logo,
            COALESCE(ARRAY_AGG(p.id ORDER BY p.id) FILTER (WHERE p.id IS NOT NULL), '{}') AS "proIds"
     FROM facilities f LEFT JOIN professionals p ON p.facility_id = f.id AND p.is_active
     GROUP BY f.id ORDER BY f.name`
  );
  return ok(res, result.rows);
});

export const listProfessionals = asyncHandler(async (req, res) => {
  const { specialty } = req.query;
  const result = await pool.query(
    `SELECT ${PRO_COLUMNS} FROM professionals p LEFT JOIN facilities f ON f.id = p.facility_id
     WHERE p.is_active AND ($1::text IS NULL OR $1 = ANY(p.specialties))
     ORDER BY p.id`,
    [specialty || null]
  );
  return ok(res, result.rows);
});

export const getProfessional = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT ${PRO_COLUMNS} FROM professionals p LEFT JOIN facilities f ON f.id = p.facility_id WHERE p.id = $1 AND p.is_active`,
    [Number(req.params.id) || 0]
  );
  if (!result.rows[0]) return fail(res, 404, "Profesional tidak ditemukan.");
  return ok(res, result.rows[0]);
});
