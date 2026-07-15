export default function SectionCard({ section, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(section)}
      className={`text-left w-full bg-ink-900 border rounded-xl p-4 transition-colors ${
        selected ? "border-brass-500 ring-1 ring-brass-500" : "border-ink-700 hover:border-ink-700/60"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3 font-mono text-sm">
          <span className="text-parchment-100/50">IPC {section.ipcSection}</span>
          <span className="text-brass-400">→</span>
          <span className="text-brass-400">BNS {section.bnsSection}</span>
        </div>
        {typeof section.relevance === "number" && (
          <span className="text-xs text-parchment-100/40">
            match {(section.relevance * 100).toFixed(0)}%
          </span>
        )}
      </div>
      <h3 className="font-display text-parchment-50 text-lg mb-1">{section.offenceTitle}</h3>
      <p className="text-parchment-100/60 text-sm mb-2">{section.bnsSummary}</p>
      <p className="text-xs text-seal-600/90">{section.notes}</p>
    </button>
  );
}
