import { generateFirDraft } from "../services/geminiService.js";
import FirDraft from "../models/FirDraft.js";

// POST /api/fir/generate
export async function createFirDraft(req, res) {
  try {
    const {
      incidentText,
      complainantName,
      location,
      dateTime,
      selectedSections = [],
    } = req.body;

    if (!incidentText || !incidentText.trim()) {
      return res.status(400).json({ error: "incidentText is required" });
    }
    if (!selectedSections.length) {
      return res.status(400).json({ error: "At least one selected legal section is required" });
    }

    const draftText = await generateFirDraft({
      incidentText,
      complainantName,
      location,
      dateTime,
      selectedSections,
    });

    let saved = null;
    try {
      saved = await FirDraft.create({
        incidentText,
        complainantName,
        location,
        dateTime,
        selectedSections,
        draftText,
      });
    } catch (_) {
      // DB may not be connected in dev — still return the draft
    }

    res.json({ draftText, id: saved?._id });
  } catch (err) {
    console.error(err);
    if (err.message?.includes("GEMINI_API_KEY")) {
      return res.status(503).json({ error: err.message });
    }
    res.status(500).json({ error: "Failed to generate FIR draft" });
  }
}

// GET /api/fir/:id
export async function getFirDraft(req, res) {
  try {
    const draft = await FirDraft.findById(req.params.id);
    if (!draft) return res.status(404).json({ error: "Draft not found" });
    res.json(draft);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch draft" });
  }
}

// GET /api/fir
export async function listFirDrafts(req, res) {
  try {
    const drafts = await FirDraft.find().sort({ createdAt: -1 }).limit(50);
    res.json(drafts);
  } catch (err) {
    res.status(500).json({ error: "Failed to list drafts" });
  }
}
