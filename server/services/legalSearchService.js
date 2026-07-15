import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import stringSimilarity from "string-similarity";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(__dirname, "..", "data", "ipcBnsMapping.json");

let LEGAL_DB = [];

function loadDatabase() {
  const raw = fs.readFileSync(dataPath, "utf-8");
  LEGAL_DB = JSON.parse(raw);
}
loadDatabase();

/**
 * This module simulates the "retrieval" half of RAG.
 * In production you would replace this with a Pinecone (or other vector DB)
 * similarity search over Gemini embeddings, as described in the project brief.
 * The interface (retrieveRelevantSections) is kept the same shape so swapping
 * the implementation later doesn't require touching the controllers.
 */

const STOPWORDS = new Set([
  "a", "an", "the", "of", "in", "on", "at", "to", "from", "by", "with",
  "someone", "some", "near", "and", "or", "is", "was", "were", "her", "his",
  "their", "it", "this", "that",
]);

/**
 * Very small stemmer so word forms like "snatched" / "snatching" / "snatch"
 * are treated as the same token. Not linguistically perfect, but enough to
 * fix the common case of an officer's tense not matching the dataset's.
 */
function stem(word) {
  return word
    .toLowerCase()
    .replace(/(ing|ed|es)$/, "")
    .replace(/s$/, "");
}

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w && !STOPWORDS.has(w))
    .map(stem);
}

function scoreEntry(entry, queryText) {
  const queryTokens = new Set(tokenize(queryText));

  // Keyword-phrase score: for each keyword phrase, what fraction of its
  // (stemmed) words appear in the query. Squaring the fraction means a full
  // phrase match ("gold chain snatching") scores far higher than a partial,
  // incidental overlap ("woman" alone matching a generic phrase).
  let keywordScore = 0;
  for (const phrase of entry.keywords || []) {
    const phraseTokens = tokenize(phrase);
    if (phraseTokens.length === 0) continue;
    const matched = phraseTokens.filter((t) => queryTokens.has(t)).length;
    const fraction = matched / phraseTokens.length;
    // weight by phrase length too, so specific multi-word phrases that fully
    // match outrank single generic words that happen to match
    keywordScore += fraction * fraction * phraseTokens.length;
  }

  // Fuzzy text similarity as a light tiebreaker only, not the primary signal.
  const haystack = [entry.offenceTitle, entry.ipcSummary, entry.bnsSummary]
    .join(" ")
    .toLowerCase();
  const fuzzyScore = stringSimilarity.compareTwoStrings(haystack, queryText.toLowerCase());

  return keywordScore + fuzzyScore * 0.2;
}

/**
 * Retrieve the top-N most relevant legal entries for a free-text incident
 * description (from voice or typed input).
 */
export function retrieveRelevantSections(queryText, topN = 3) {
  const scored = LEGAL_DB.map((entry) => ({
    entry,
    score: scoreEntry(entry, queryText),
  }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, topN).map((s) => ({ ...s.entry, relevance: s.score }));
}

/**
 * Direct lookup: given an IPC section number, find its BNS mapping.
 */
export function findByIpcSection(ipcSection) {
  return LEGAL_DB.find(
    (e) => e.ipcSection.replace(/\s/g, "") === String(ipcSection).replace(/\s/g, "")
  );
}

/**
 * Direct lookup: given a BNS section number, find the originating IPC section.
 */
export function findByBnsSection(bnsSection) {
  return LEGAL_DB.find(
    (e) => e.bnsSection.replace(/\s/g, "") === String(bnsSection).replace(/\s/g, "")
  );
}

export function getAllSections() {
  return LEGAL_DB;
}
