import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { generateFir, listAllSections } from "../api/client.js";

export default function FirGenerator() {
  const location = useLocation();
  const passedState = location.state || {};

  const [incidentText, setIncidentText] = useState(
    passedState.incidentText || ""
  );

  // Sections coming from Incident Assistant (backward compatibility)
  const assistantSelectedSections =
    passedState.selectedSections || [];

  const [manualSelectedBnsNumbers, setManualSelectedBnsNumbers] = useState(
    []
  );

  // Load mapping data from backend once, used for search + conversion.
  const [allSections, setAllSections] = useState([]);
  const [sectionsLoading, setSectionsLoading] = useState(false);

  // Pre-fill manual selection from Incident Assistant.
  // Requirement: if opened from Incident Assistant, keep existing selectedSections and preselect them.
  useEffect(() => {
    const prefilledBns = (assistantSelectedSections || [])
      .map((s) => s?.bnsSection)
      .filter(Boolean);

    // If assistant gave objects, reflect them in the manual BNS selection UI.
    setManualSelectedBnsNumbers(Array.from(new Set(prefilledBns)));
  }, []);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setSectionsLoading(true);
        const data = await listAllSections();
        if (!mounted) return;
        setAllSections(Array.isArray(data) ? data : []);
      } catch (_) {
        // Best-effort: if backend is down, we can still render UI and try to generate.
        // Conversion/search will rely on allSections (may be empty).
      } finally {
        if (mounted) setSectionsLoading(false);
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  const mergedSelectedSections = useMemo(() => {
    const byBns = new Map();

    // Start from assistant-selected objects
    for (const s of assistantSelectedSections || []) {
      if (s?.bnsSection) byBns.set(String(s.bnsSection), s);
    }

    // Add/override from manual BNS selections
    for (const bns of manualSelectedBnsNumbers || []) {
      const bnsKey = String(bns);
      const existing = byBns.get(bnsKey);
      if (existing) continue;

      // Convert BNS number into the correct object using mapping
      const mapped = allSections.find(
        (e) => String(e.bnsSection) === bnsKey
      );

      if (mapped) {
        byBns.set(bnsKey, {
          ipcSection: String(mapped.ipcSection),
          bnsSection: String(mapped.bnsSection),
          offenceTitle: mapped.offenceTitle,
        });
      } else {
        // Keep a minimal shape; backend may still fail if ipcSection missing.
        byBns.set(bnsKey, {
          ipcSection: "",
          bnsSection: bnsKey,
          offenceTitle: "",
        });
      }
    }

    return Array.from(byBns.values()).filter(
      (s) => s?.bnsSection
    );
  }, [assistantSelectedSections, manualSelectedBnsNumbers, allSections]);

  const [complainantName, setComplainantName] = useState("");
  const [firLocation, setFirLocation] = useState("");

  // Auto-fill current date & time
  const [dateTime, setDateTime] = useState(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    const local = new Date(now.getTime() - offset * 60000);
    return local.toISOString().slice(0, 16);
  });

  // Search + dropdown state
  const [bnsQuery, setBnsQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [localError, setLocalError] = useState(null);

  const filteredOptions = useMemo(() => {
    const q = (bnsQuery || "").trim().toLowerCase();
    if (!q) return [];

    // Search by BNS number, IPC number, offence title
    return (allSections || [])
      .filter((e) => {
        const bns = String(e.bnsSection || "").toLowerCase();
        const ipc = String(e.ipcSection || "").toLowerCase();
        const title = String(e.offenceTitle || "").toLowerCase();
        return bns.includes(q) || ipc.includes(q) || title.includes(q);
      })
      .slice(0, 12);
  }, [bnsQuery, allSections]);

  const selectedBnsSet = useMemo(() => {
    return new Set((mergedSelectedSections || []).map((s) => String(s.bnsSection)));
  }, [mergedSelectedSections]);

  function toggleBnsNumber(bnsSection) {
    const key = String(bnsSection);
    setManualSelectedBnsNumbers((prev) => {
      const set = new Set(prev.map(String));
      if (set.has(key)) set.delete(key);
      else set.add(key);
      return Array.from(set);
    });

    setLocalError(null);
  }

  const canGenerate = !!incidentText.trim() && mergedSelectedSections.length > 0;

  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleGenerate(e) {
    e.preventDefault();

    setLoading(true);
    setError(null);
    setLocalError(null);

    try {
      if (!canGenerate) {
        setLocalError(
          "Please select at least one applicable BNS section."
        );
        return;
      }

      const payloadSelectedSections = mergedSelectedSections.map((s) => ({
        ipcSection: String(s.ipcSection),
        bnsSection: String(s.bnsSection),
        offenceTitle: s.offenceTitle,
      }));

      const data = await generateFir({
        incidentText,
        complainantName,
        location: firLocation,
        dateTime,
        selectedSections: payloadSelectedSections,
      });

      setDraft(data.draftText);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          "Couldn't generate FIR draft. Please check your backend server."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">

      <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">
        AUTOMATED FIR DRAFTING
      </p>

      <h1 className="font-display text-4xl text-parchment-50 mb-3">
        FIR Draft Generator
      </h1>

      {mergedSelectedSections.length === 0 ? (
        <p className="text-yellow-300 text-sm mb-6">
          Please select at least one applicable BNS section.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2 mb-6">
          {mergedSelectedSections.map((section) => (
            <span
              key={section.bnsSection}
              className="px-3 py-1 rounded-full bg-brass-500 text-black text-xs font-semibold"
            >
              ✓ BNS {section.bnsSection} - {section.offenceTitle}
            </span>
          ))}
        </div>
      )}

      <form
        onSubmit={handleGenerate}
        className="bg-ink-900 border border-ink-700 rounded-2xl p-6 space-y-5"
      >
        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Incident Description
          </label>

          <textarea
            rows={5}
            required
            value={incidentText}
            onChange={(e) => setIncidentText(e.target.value)}
            className="w-full bg-ink-950 border border-ink-700 rounded-lg p-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-4">

          <div>
            <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
              Complainant Name
            </label>

            <input
              type="text"
              value={complainantName}
              onChange={(e) => setComplainantName(e.target.value)}
              className="w-full bg-ink-950 border border-ink-700 rounded-lg p-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
              Location
            </label>

            <input
              type="text"
              value={firLocation}
              onChange={(e) => setFirLocation(e.target.value)}
              className="w-full bg-ink-950 border border-ink-700 rounded-lg p-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
              Date & Time
            </label>

            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full bg-ink-950 border border-ink-700 rounded-lg p-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />
          </div>

        </div>

        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Applicable BNS Section(s)
          </label>

          <div className="relative">
            <input
              type="text"
              value={bnsQuery}
              onChange={(e) => {
                setBnsQuery(e.target.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              placeholder={sectionsLoading ? "Loading sections..." : "Search BNS/IPC/title"}
              className="w-full bg-ink-950 border border-ink-700 rounded-lg p-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            />

            {dropdownOpen && filteredOptions.length > 0 && (
              <div className="absolute z-10 mt-2 w-full bg-ink-950 border border-ink-700 rounded-lg overflow-hidden">
                {filteredOptions.map((opt) => {
                  const key = String(opt.bnsSection);
                  const isSelected = selectedBnsSet.has(key);
                  return (
                    <button
                      type="button"
                      key={opt.id || key}
                      onClick={() => {
                        toggleBnsNumber(opt.bnsSection);
                        setBnsQuery("");
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-ink-900 text-parchment-50"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-sm">
                          {opt.bnsSection} - {opt.offenceTitle}
                        </div>
                        <div
                          className={
                            isSelected
                              ? "text-brass-400 font-semibold"
                              : "text-parchment-100/40"
                          }
                        >
                          {isSelected ? "✓" : "Add"}
                        </div>
                      </div>
                      <div className="text-xs text-parchment-100/40 mt-1">
                        IPC {opt.ipcSection}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {mergedSelectedSections.length === 0 && (
            <p className="text-yellow-300 text-sm mt-2">
              Please select at least one applicable BNS section.
            </p>
          )}

          {localError && (
            <p className="text-yellow-300 text-sm mt-2">{localError}</p>
          )}

          {mergedSelectedSections.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {mergedSelectedSections.map((section) => (
                <button
                  type="button"
                  key={section.bnsSection}
                  onClick={() => toggleBnsNumber(section.bnsSection)}
                  className="px-3 py-1 rounded-full bg-brass-500 text-black text-xs font-semibold hover:bg-brass-400"
                  aria-label={`Remove BNS ${section.bnsSection}`}
                >
                  ✓ BNS {section.bnsSection} - {section.offenceTitle}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !incidentText.trim() || mergedSelectedSections.length === 0}
          className="px-6 py-3 rounded-full bg-brass-500 text-black font-semibold hover:bg-brass-400 disabled:opacity-50"
        >
          {loading ? "Generating..." : "Generate FIR Draft"}
        </button>
      </form>

      {error && (
        <div className="mt-6 bg-red-600/20 border border-red-500 rounded-lg p-4 text-red-200">
          {error}
        </div>
      )}

      {draft && (
        <div className="mt-8">

          <h2 className="text-2xl text-parchment-50 mb-4">
            Generated FIR Draft
          </h2>

          <div className="bg-parchment-50 text-black rounded-2xl p-6 whitespace-pre-wrap leading-7">
            {draft}
          </div>

        </div>
      )}

    </div>
  );
}

