import express from "express";
import { verifyToken } from "../middleware/authMiddleware.js";
import { authorizeRole } from "../middleware/authorizeRole.js";
import { asyncHandler, fail, ok, toId } from "../utils/http.js";
import { listFacilities, listProfessionals, getProfessional } from "../controllers/catalogController.js";
import { getTests, getTest, submitAssessment, listAssessments, getAssessment } from "../controllers/assessmentController.js";
import { startChat, getChat, sendMessage, endChat, updateChat, listChats } from "../controllers/trialChatController.js";
import * as sc from "../controllers/selfCareController.js";
import { listTrialNotifications } from "../controllers/trialChatNotifications.js";

const router = express.Router();
const userOnly = [verifyToken, authorizeRole("user")];

// Katalog publik
router.get("/facilities", listFacilities);
router.get("/professionals", listProfessionals);
router.get("/professionals/:id", getProfessional);

// Tes kesehatan mental
router.get("/assessments/tests", getTests);
router.get("/assessments/tests/:key", getTest);
router.post("/assessments", ...userOnly, submitAssessment);
router.get("/assessments", ...userOnly, listAssessments);
router.get("/assessments/:id", ...userOnly, getAssessment);

// Trial chat 15 menit
router.get("/trial-chats", ...userOnly, listChats);
router.get("/trial-chat-notifications", ...userOnly, asyncHandler(async (req, res) => ok(res, await listTrialNotifications(req.user.id))));
router.patch("/trial-chat-notifications/:id/read", ...userOnly, asyncHandler(async (req, res) => {
  const r = await (await import("../config/db.js")).default.query("UPDATE trial_chat_notifications SET is_read = TRUE WHERE id = $1 AND recipient_user_id = $2 RETURNING id", [toId(req.params.id), req.user.id]);
  if (!r.rowCount) return fail(res, 404, "Notifikasi tidak ditemukan.");
  return ok(res, { id: r.rows[0].id });
}));
router.post("/trial-chats", ...userOnly, startChat);
router.get("/trial-chats/:id", ...userOnly, getChat);
router.post("/trial-chats/:id/messages", ...userOnly, sendMessage);
router.post("/trial-chats/:id/end", ...userOnly, endChat);
router.patch("/trial-chats/:id", ...userOnly, updateChat);

// Self care
router.get("/moods", ...userOnly, sc.listMoods);
router.put("/moods/:date", ...userOnly, sc.saveMood);
router.delete("/moods/:date", ...userOnly, sc.deleteMood);
router.get("/journals", ...userOnly, sc.listJournals);
router.post("/journals", ...userOnly, sc.createJournal);
router.delete("/journals/trash", ...userOnly, sc.emptyTrash);
router.patch("/journals/:id", ...userOnly, sc.updateJournal);
router.delete("/journals/:id", ...userOnly, sc.deleteJournal);
router.get("/collections", ...userOnly, sc.listCollections);
router.post("/collections", ...userOnly, sc.createCollection);
router.patch("/collections/:id", ...userOnly, sc.updateCollection);
router.delete("/collections/:id", ...userOnly, sc.deleteCollection);

export default router;
