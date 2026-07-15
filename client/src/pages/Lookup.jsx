import { useState } from "react";
import { Search } from "lucide-react";
import { lookupByIpc, compareSection } from "../api/client.js";

export default function Lookup() {
  const [ipcNumber, setIpcNumber] = useState("");
  const [entry, setEntry] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    if (!ipcNumber.trim()) return;
    setLoading(true);
    setError(null);
    setEntry(null);
    setComparison(null);
    try {
      const data = await lookupByIpc(ipcNumber.trim());
      setEntry(data);
      const compData = await compareSection({ ipcSection: ipcNumber.trim() });
      setComparison(compData.comparison);
    } catch (err) {
      setError(err?.response?.data?.error || "No mapping found for that section.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">
        SMART MAPPER
      </p>
      <h1 className="font-display text-3xl text-gray-900 dark:text-parchment-50 mb-6">
        Search an IPC section, get its BNS equivalent
      </h1>

      <form onSubmit={handleSearch} className="flex gap-2 mb-8">
        <input
          value={ipcNumber}
          onChange={(e) => setIpcNumber(e.target.value)}
          placeholder="e.g. 420"
          className="flex-1 bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-lg px-4 py-3 text-gray-900 dark:text-parchment-50 font-mono focus:outline-none focus:ring-2 focus:ring-brass-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-3 rounded-lg bg-brass-500 text-ink-950 font-semibold flex items-center gap-2 hover:bg-brass-400 disabled:opacity-40"
        >
          <Search className="w-4 h-4" />
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {error && (
        <div className="border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-gray-900 dark:text-parchment-50 text-sm mb-6">
          {error}
        </div>
      )}

      {entry && (
        <div className="bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 font-mono text-sm mb-3">
            <span className="text-gray-700 dark:text-parchment-100/50">IPC {entry.ipcSection}</span>
            <span className="text-brass-400">→</span>
            <span className="text-brass-400">BNS {entry.bnsSection}</span>
          </div>
          <h2 className="font-display text-2xl text-gray-900 dark:text-parchment-50 mb-4">{entry.offenceTitle}</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-ink-950 rounded-xl p-4 border border-gray-300 dark:border-ink-700">
              <p className="text-xs uppercase tracking-wide text-gray-600 dark:text-parchment-100/40 mb-2">
                IPC (old)
              </p>
              <p className="text-gray-700 dark:text-parchment-100/80 text-sm mb-3">{entry.ipcSummary}</p>
              <p className="text-xs text-gray-600 dark:text-parchment-100/50">Punishment: {entry.punishmentIpc}</p>
            </div>
            <div className="bg-white dark:bg-ink-950 rounded-xl p-4 border border-brass-500/30">
              <p className="text-xs uppercase tracking-wide text-brass-400 mb-2">BNS (new)</p>
              <p className="text-gray-700 dark:text-parchment-100/80 text-sm mb-3">{entry.bnsSummary}</p>
              <p className="text-xs text-gray-600 dark:text-parchment-100/50">Punishment: {entry.punishmentBns}</p>
            </div>
          </div>

          <p className="text-xs text-gray-600 dark:text-seal-600/90 mt-4">{entry.notes}</p>
        </div>
      )}

      {comparison && (
        <div className="bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-2xl p-6">
          <h3 className="font-display text-gray-900 dark:text-parchment-50 mb-2">AI comparative analysis</h3>
          <p className="text-gray-600 dark:text-parchment-100/70 text-sm whitespace-pre-wrap">{comparison}</p>
        </div>
      )}
    </div>
  );
}
