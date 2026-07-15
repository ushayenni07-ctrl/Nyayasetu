import {
  retrieveRelevantSections,
  findByIpcSection,
  findByBnsSection,
  getAllSections,
} from "../services/legalSearchService.js";
import { explainRecommendation, generateComparison } from "../services/geminiService.js";
import SearchHistory from "../models/SearchHistory.js";

// POST /api/sections/recommend  { incidentText, inputMode }
export async function recommendSections(req, res) {
  try {
    const { incidentText, inputMode = "text" } = req.body;
    if (!incidentText || !incidentText.trim()) {
      return res.status(400).json({ error: "incidentText is required" });
    }

    const retrieved = retrieveRelevantSections(incidentText, 3);

    let aiExplanation = null;
    try {
      aiExplanation = await explainRecommendation(incidentText, retrieved);
    } catch (aiErr) {
      // Gemini not configured yet — still return raw retrieval results
      aiExplanation = null;
    }

    // Best-effort save; don't fail the request if DB isn't connected
    try {
      await SearchHistory.create({
        queryText: incidentText,
        inputMode,
        resultSections: retrieved.map((r) => ({
          ipcSection: r.ipcSection,
          bnsSection: r.bnsSection,
        })),
      });
    } catch (_) {}

    res.json({
      retrievedSections: retrieved,
      aiExplanation,
      warning: aiExplanation
        ? undefined
        : "GEMINI_API_KEY not configured — showing raw retrieval results only.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to process recommendation" });
  }
}

// GET /api/sections/ipc/:number
export async function lookupByIpc(req, res) {
  const entry = findByIpcSection(req.params.number);
  if (!entry) return res.status(404).json({ error: "No mapping found for that IPC section" });
  res.json(entry);
}

// GET /api/sections/bns/:number
export async function lookupByBns(req, res) {
  const entry = findByBnsSection(req.params.number);
  if (!entry) return res.status(404).json({ error: "No mapping found for that BNS section" });
  res.json(entry);
}

// GET /api/sections
export async function listAllSections(req, res) {
  res.json(getAllSections());
}

// POST /api/sections/compare  { ipcSection }
export async function compareSection(req, res) {
  try {
    const { ipcSection, bnsSection } = req.body;
    const entry = ipcSection ? findByIpcSection(ipcSection) : findByBnsSection(bnsSection);
    if (!entry) return res.status(404).json({ error: "Section not found in local dataset" });

    let comparison = null;
    try {
      comparison = await generateComparison(entry);
    } catch (aiErr) {
      comparison = null;
    }

    res.json({
      entry,
      comparison,
      warning: comparison
        ? undefined
        : "GEMINI_API_KEY not configured — showing raw entry only.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate comparison" });
  }
}
