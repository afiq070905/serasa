import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pool from "../config/db.js";

// Menjalankan database/schema.sql lalu database/seed.sql (npm run db:init)
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../database");

try {
  for (const file of ["schema.sql", "seed.sql"]) {
    await pool.query(await fs.readFile(path.join(dir, file), "utf8"));
    console.log(`✓ ${file} berhasil dijalankan`);
  }
  console.log("Database SERASA siap. Akun demo: demo@serasa.id / Serasa123!");
} catch (error) {
  console.error("Gagal menyiapkan database:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
