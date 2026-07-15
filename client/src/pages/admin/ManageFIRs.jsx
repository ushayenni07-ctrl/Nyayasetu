import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar.jsx";
import { deleteAdminFirDraft, getAdminFirs } from "../../api/adminApi.js";

export default function ManageFIRs() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [firs, setFirs] = useState([]);

  const [query, setQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [officerId, setOfficerId] = useState("");

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        setLoading(true);
        const data = await getAdminFirs();
        if (!mounted) return;
        setFirs(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || "Failed to load FIRs");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  const officers = useMemo(() => {
    const set = new Set(firs.map((f) => f.officerId).filter(Boolean));
    return Array.from(set);
  }, [firs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return firs.filter((f) => {
      const hay = `${f.complainantName || ""} ${f.location || ""} ${f.incidentText || ""} ${f.draftText || ""}`.toLowerCase();
      if (q && !hay.includes(q)) return false;

      if (officerId && String(f.officerId || "") !== String(officerId)) return false;

      const createdAt = f.createdAt ? new Date(f.createdAt) : null;
      if (fromDate && createdAt && createdAt < new Date(fromDate)) return false;
      if (toDate && createdAt && createdAt > new Date(toDate)) return false;

      return true;
    });
  }, [firs, query, officerId, fromDate, toDate]);

  function downloadText(f) {
    const text = f.draftText || f.incidentText || "";
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FIR_${f._id || "draft"}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function handleDelete(f) {
    if (!window.confirm("Delete this FIR draft?")) return;
    try {
      await deleteAdminFirDraft(f._id);
      setFirs((prev) => prev.filter((x) => x._id !== f._id));
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Failed to delete FIR");
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <AdminSidebar />
        <main className="min-w-0">
          <div className="mb-6">
            <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">ADMIN</p>
            <h1 className="font-display text-3xl text-parchment-50 mb-2">Manage FIRs</h1>
            <p className="text-parchment-100/60">Search, filter, download and delete FIR drafts.</p>
          </div>

          {error && (
            <div className="mb-4 border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-parchment-50 text-sm">
              {error}
            </div>
          )}

          <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5 mb-6">
            <div className="grid md:grid-cols-4 gap-3">
              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">Search FIR</label>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by text / complainant / location"
                  className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">Filter by officer</label>
                <select
                  value={officerId}
                  onChange={(e) => setOfficerId(e.target.value)}
                  className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
                >
                  <option value="">All officers</option>
                  {officers.map((id) => (
                    <option key={id} value={id}>{id}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">Filter by date</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="bg-ink-950 border border-ink-700 rounded-lg px-3 py-2 text-parchment-50"
                  />
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="bg-ink-950 border border-ink-700 rounded-lg px-3 py-2 text-parchment-50"
                  />
                </div>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-6 text-parchment-100/70">Loading…</div>
          ) : (
            <div className="bg-ink-900 border border-ink-700 rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-ink-950 border-b border-ink-700">
                    <tr>
                      <th className="text-left text-xs uppercase tracking-wide text-parchment-100/40 py-3 px-4">Complainant</th>
                      <th className="text-left text-xs uppercase tracking-wide text-parchment-100/40 py-3 px-4">Location</th>
                      <th className="text-left text-xs uppercase tracking-wide text-parchment-100/40 py-3 px-4">Officer</th>
                      <th className="text-left text-xs uppercase tracking-wide text-parchment-100/40 py-3 px-4">Date</th>
                      <th className="text-left text-xs uppercase tracking-wide text-parchment-100/40 py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-parchment-100/60">No FIRs found.</td>
                      </tr>
                    ) : (
                      filtered.map((f) => (
                        <tr key={f._id} className="border-b border-ink-700">
                          <td className="py-4 px-4">
                            <div className="text-parchment-50 font-medium">{f.complainantName || "—"}</div>
                            <div className="text-parchment-100/60 text-xs mt-1">{f.incidentText?.slice(0, 30) || ""}{f.incidentText?.length > 30 ? "…" : ""}</div>
                          </td>
                          <td className="py-4 px-4 text-parchment-100/70 text-sm">{f.location || "—"}</td>
                          <td className="py-4 px-4 text-parchment-100/70 text-sm">{f.officerId || "anonymous"}</td>
                          <td className="py-4 px-4 text-parchment-100/70 text-sm">{f.createdAt ? new Date(f.createdAt).toLocaleDateString() : "—"}</td>
                          <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => window.alert(f.draftText || "No draft text")}
                                className="px-3 py-2 rounded-lg bg-ink-950 border border-ink-700 text-parchment-50 text-sm font-semibold hover:bg-ink-900"
                              >
                                View
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadText(f)}
                                className="px-3 py-2 rounded-lg bg-brass-500 text-ink-950 text-sm font-semibold hover:bg-brass-400"
                              >
                                Download FIR
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(f)}
                                className="px-3 py-2 rounded-lg bg-red-600/20 border border-red-500/20 text-red-200 text-sm font-semibold hover:bg-red-600/25"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

