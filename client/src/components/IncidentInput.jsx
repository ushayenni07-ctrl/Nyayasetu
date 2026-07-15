import { useEffect, useState } from "react";
import { Mic, Square, Languages } from "lucide-react";
import { useVoiceInput } from "../hooks/useVoiceInput.js";

const LANGS = [
  { code: "en-IN", label: "English (India)" },
  { code: "te-IN", label: "Telugu" },
];

export default function IncidentInput({ onSubmit, loading }) {
  const [lang, setLang] = useState("en-IN");
  const { isSupported, isListening, transcript, error, start, stop, setTranscript } =
    useVoiceInput({ lang });
  const [text, setText] = useState("");

  useEffect(() => {
    if (transcript) setText(transcript);
  }, [transcript]);

  return (
    <div className="bg-ink-900 border border-ink-700 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl text-gray-900 dark:text-parchment-50">Describe the incident</h2>

        <div className="flex items-center gap-2 text-gray-600 dark:text-parchment-100/60 text-sm">
          <Languages className="w-4 h-4" />
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            className="bg-ink-800 border border-ink-700 rounded-md px-2 py-1 text-parchment-100 text-sm"
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='e.g. "Someone snatched a gold chain from a woman near the bus stand" or speak using the mic'
        rows={4}
        className="w-full bg-white dark:bg-ink-950 border border-gray-300 dark:border-ink-700 rounded-lg p-3 text-gray-900 dark:text-parchment-50 placeholder:text-gray-500 dark:placeholder:text-parchment-100/30 focus:outline-none focus:ring-2 focus:ring-brass-500 font-body"
      />

      {error && <p className="text-seal-600 text-sm mt-2">{error}</p>}
      {!isSupported && (
        <p className="text-parchment-100/40 text-xs mt-2">
          Voice input needs a Chromium-based browser (Chrome, Edge). You can still type above.
        </p>
      )}

      <div className="flex items-center justify-between mt-4">
        <button
          type="button"
          onClick={isListening ? stop : start}
          disabled={!isSupported}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            isListening
              ? "bg-seal-600 text-parchment-50 animate-pulse"
              : "bg-ink-800 text-parchment-100 hover:bg-ink-700"
          } disabled:opacity-30`}
        >
          {isListening ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          {isListening ? "Listening… tap to stop" : "Speak incident"}
        </button>

        <button
          type="button"
          disabled={!text.trim() || loading}
          onClick={() => onSubmit(text, isListening || transcript ? "voice" : "text")}
          className="px-5 py-2 rounded-full bg-brass-500 text-ink-950 font-semibold text-sm hover:bg-brass-400 transition-colors disabled:opacity-30"
        >
          {loading ? "Analyzing…" : "Get BNS Recommendation"}
        </button>
      </div>
    </div>
  );
}
