import { useState } from "react";
import { useNavigate } from "react-router-dom";
import IncidentInput from "../components/IncidentInput.jsx";
import SectionCard from "../components/SectionCard.jsx";
import { recommendSections } from "../api/client.js";

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [incidentText, setIncidentText] = useState("");
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState(null);

  async function handleSubmit(text, mode) {
    setLoading(true);
    setError(null);
    setIncidentText(text);
    try {
      const data = await recommendSections(text, mode);
      setResult(data);
      setSelected([]);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Couldn't reach the server. Is the backend running on port 5000?"
      );
    } finally {
      setLoading(false);
    }
  }

  function toggleSelect(section) {
    setSelected((prev) =>
      prev.find((s) => s.bnsSection === section.bnsSection)
        ? prev.filter((s) => s.bnsSection !== section.bnsSection)
        : [...prev, section]
    );
  }

  function proceedToFir() {
    navigate("/fir", { state: { incidentText, selectedSections: selected } });
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-8">
        <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">
          IPC → BNS TRANSITION ASSISTANT
        </p>
        <h1 className="font-display text-3xl md:text-4xl text-gray-900 dark:text-parchment-50 mb-2">
          Describe what happened. Get the correct BNS section.
        </h1>
        <p className="text-gray-600 dark:text-parchment-100/60">

          Speak or type the incident in English or Telugu. Recommendations are grounded in a
          retrieved IPC–BNS reference set, not free model guessing — always verify with the
          official gazette before filing.
        </p>
      </div>

      <IncidentInput onSubmit={handleSubmit} loading={loading} />

      {error && (
        <div className="mt-6 border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-gray-900 dark:text-parchment-50 text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8">
          <h2 className="font-display text-xl text-gray-900 dark:text-parchment-50 mb-3">
            Recommended sections
          </h2>

          {result.warning && (
            <p className="text-brass-400 text-sm mb-3">{result.warning}</p>
          )}

          {result.retrievedSections.length === 0 ? (
            <p className="text-gray-600 dark:text-parchment-100/60">
              No close match found in the local reference set for this description. Try adding
              more detail (e.g. what was taken, how force was used).
            </p>
          ) : (
            <div className="grid gap-3">
              {result.retrievedSections.map((s) => (
                <SectionCard
                  key={s.id}
                  section={s}
                  selected={!!selected.find((sel) => sel.bnsSection === s.bnsSection)}
                  onSelect={toggleSelect}
                />
              ))}
            </div>
          )}

          {result.aiExplanation && (
            <div className="mt-6 bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-xl p-5">
              <h3 className="font-display text-gray-900 dark:text-parchment-50 mb-2">AI explanation</h3>
              <p className="text-gray-600 dark:text-parchment-100/70 text-sm whitespace-pre-wrap">
                {result.aiExplanation}
              </p>
            </div>
          )}

          {selected.length > 0 && (
            <button
              onClick={proceedToFir}
              className="mt-6 px-5 py-2.5 rounded-full bg-brass-500 text-ink-950 font-semibold text-sm hover:bg-brass-400 transition-colors dark:hover:bg-brass-400"
            >
              Generate FIR draft with {selected.length} selected section
              {selected.length > 1 ? "s" : ""} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
