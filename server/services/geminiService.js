import { GoogleGenerativeAI } from "@google/generative-ai";

let genAI = null;

function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to server/.env to enable AI generation."
    );
  }

  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  return genAI;
}

function getModel() {
  return getClient().getGenerativeModel({
    model: "gemini-2.5-flash",
  });
}

// ---------------------------
// Retry helper
// ---------------------------
async function generateWithRetry(prompt, retries = 3) {
  let lastError;

  for (let i = 1; i <= retries; i++) {
    try {
      console.log(`Gemini Attempt ${i}/${retries}`);

      const model = getModel();
      const result = await model.generateContent(prompt);

      return result.response.text();
    } catch (err) {
      lastError = err;

      console.log("Gemini Error:", err.status, err.statusText);

      // Retry only for temporary server errors
      if (err.status === 503 && i < retries) {
        console.log("Gemini busy. Waiting 3 seconds...");
        await new Promise((resolve) => setTimeout(resolve, 3000));
        continue;
      }

      break;
    }
  }

  throw lastError;
}

// ---------------------------
// Recommendation
// ---------------------------
export async function explainRecommendation(
  incidentText,
  retrievedSections
) {
  const context = retrievedSections
    .map(
      (s, i) =>
        `[${i + 1}] IPC ${s.ipcSection} -> BNS ${s.bnsSection} | ${
          s.offenceTitle
        }
IPC Summary: ${s.ipcSummary}
BNS Summary: ${s.bnsSummary}
IPC Punishment: ${s.punishmentIpc}
BNS Punishment: ${s.punishmentBns}`
    )
    .join("\n\n");

  const prompt = `
You are an Indian Police Legal Assistant.

Use ONLY the legal sections below.

Incident:
"${incidentText}"

Legal Context:
${context}

Provide:

1. Recommended BNS Section
2. IPC Equivalent
3. Why it matches
4. Punishment
5. Reminder to verify with official Gazette.
`;

  return await generateWithRetry(prompt);
}

// ---------------------------
// IPC vs BNS Comparison
// ---------------------------
export async function generateComparison(entry) {
  const prompt = `
Compare these laws.

IPC ${entry.ipcSection}
${entry.ipcSummary}

BNS ${entry.bnsSection}
${entry.bnsSummary}

Punishment IPC:
${entry.punishmentIpc}

Punishment BNS:
${entry.punishmentBns}

Explain:

1. Definition
2. Punishment
3. Changes in BNS
4. Practical Police Note
`;

  return await generateWithRetry(prompt);
}

// ---------------------------
// FIR Generation
// ---------------------------
export async function generateFirDraft({
  incidentText,
  complainantName,
  location,
  dateTime,
  selectedSections,
}) {
  const sectionsText = selectedSections
    .map(
      (s) =>
        `BNS ${s.bnsSection} (${s.offenceTitle}) - IPC ${s.ipcSection}`
    )
    .join(", ");

  const prompt = `
Draft a professional FIR.

Complainant:
${complainantName || "[TO BE FILLED]"}

Location:
${location || "[TO BE FILLED]"}

Date & Time:
${dateTime || "[TO BE FILLED]"}

Incident:
${incidentText}

Applicable Sections:
${sectionsText}

Structure:

1. Complainant Details
2. Date, Time & Place
3. Facts
4. Applicable Sections
5. Action Requested

End with:

"This is an AI-generated FIR draft and must be verified by the Station House Officer."
`;

  try {
    return await generateWithRetry(prompt);
  } catch (err) {
    console.log("Gemini unavailable. Returning fallback FIR.");

    // Fallback FIR
    return `
==============================
FIRST INFORMATION REPORT (FIR)
==============================

Complainant:
${complainantName || "________________"}

Location:
${location || "________________"}

Date & Time:
${dateTime || "________________"}

Incident Description:
${incidentText}

Applicable BNS Sections:
${sectionsText}

Facts of the Case:
Based on the complainant's statement, the above incident has been reported. The investigating officer shall verify all facts and collect supporting evidence before registration.

Action Requested:
Kindly register the case under the applicable BNS sections and proceed according to law.

----------------------------------------------------
AI Service was temporarily unavailable.

This draft has been generated using the offline fallback template.

Please verify before official filing.
----------------------------------------------------
`;
  }
}