import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar.jsx";
import { deleteAdminUser, getAdminUsers, setAdminUserActive } from "../../api/adminApi.js";

function Badge({ variant, children }) {
  const cls =
    variant === "active"
      ? "bg-seal-600/20 text-seal-600 border border-seal-600/30"
      : "bg-yellow-400/10 text-yellow-200 border border-yellow-400/20";
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${cls}`}>
      {children}
    </span>
  );
}

function TableHeader({ children }) {
  return (
    <th className="text-left text-xs uppercase tracking-wide text-parchment-100/40 py-3">
      {children}
    </th>
  );
}

export default function ManageUsers() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [users, setUsers] = useState([]);

  const [query, setQuery] = useState("");

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        setLoading(true);
        const data = await getAdminUsers();
        if (!mounted) return;
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || "Failed to load users");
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
    const q = query.trim().toLowerCase();
    const base = users.filter((u) => u.role === "Officer");
    if (!q) return base;
    return base.filter((u) => {
      const hay = `${u.name || ""} ${u.email || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [users, query]);

  async function handleToggleActive(u) {
    const next = !u.isActive;
    try {
      await setAdminUserActive(u.id, next);
      setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, isActive: next } : x)));
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Failed to update status");
    }
  }

  async function handleDelete(u) {
    if (!window.confirm(`Delete ${u.name || u.email}?`)) return;
    try {
      await deleteAdminUser(u.id);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Failed to delete user");
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <AdminSidebar />

        <main className="min-w-0">
          <div className="mb-6">
            <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">ADMIN</p>
            <h1 className="font-display text-3xl text-parchment-50 mb-2">Manage Officers</h1>
            <p className="text-parchment-100/60">Search, create, edit and manage officer accounts.</p>
          </div>

          {error && (
            <div className="mb-4 border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-parchment-50 text-sm">
              {error}
            </div>
          )}

          <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5 mb-6">
            <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
              <div>
                <div className="text-xs uppercase tracking-wide text-parchment-100/40">Search officers</div>
                <div className="mt-1 text-parchment-50 font-display text-xl">{officers.length} results</div>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or email"
                  className="flex-1 md:w-[320px] bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
                />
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
                      <TableHeader>Name</TableHeader>
                      <TableHeader>Email</TableHeader>
                      <TableHeader>Status</TableHeader>
                      <TableHeader>Actions</TableHeader>
                    </tr>
                  </thead>
                  <tbody>
                    {officers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-6 text-parchment-100/60">
                          No officers found.
                        </td>
                      </tr>
                    ) : (
                      officers.map((u) => (
                        <tr key={u.id} className="border-b border-ink-700">
                          <td className="py-4 px-4">
                            <div className="text-parchment-50 font-medium">{u.name}</div>
                          </td>
                          <td className="py-4 px-4 text-parchment-100/70 text-sm">{u.email}</td>
                          <td className="py-4 px-4">
                            <Badge variant={u.isActive ? "active" : "disabled"}>
                              {u.isActive ? "Active" : "Disabled"}
                            </Badge>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(u)}
                                className={
                                  u.isActive
                                    ? "px-3 py-2 rounded-lg bg-yellow-400/10 border border-yellow-400/20 text-yellow-200 text-sm font-semibold hover:bg-yellow-400/15"
                                    : "px-3 py-2 rounded-lg bg-seal-600/20 border border-seal-600/30 text-seal-600 text-sm font-semibold hover:bg-seal-600/25"
                                }
                              >
                                {u.isActive ? "Disable Officer" : "Enable Officer"}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(u)}
                                className="px-3 py-2 rounded-lg bg-red-600/20 border border-red-500/20 text-red-200 text-sm font-semibold hover:bg-red-600/25"
                              >
                                Delete
                              </button>

                              <button
                                type="button"
                                disabled
                                className="px-3 py-2 rounded-lg bg-ink-950 border border-ink-700 text-parchment-100/40 text-sm font-semibold"
                                title="Backend edit/create may not be available in current implementation"
                              >
                                Edit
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

