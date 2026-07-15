import { Router } from "express";
import { createFirDraft, getFirDraft, listFirDrafts } from "../controllers/firController.js";

const router = Router();

router.post("/generate", createFirDraft);
router.get("/:id", getFirDraft);
router.get("/", listFirDrafts);

export default router;
