import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar.jsx";
import { getAdminDashboardStats } from "../../api/adminApi.js";

function StatCard({ label, value }) {
  return (
    <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
      <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
        {label}
      </div>
      <div className="font-display text-3xl text-parchment-50">{value}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        setLoading(true);
        const data = await getAdminDashboardStats();
        if (!mounted) return;
        setStats(data);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || "Failed to load dashboard stats");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  const cards = useMemo(() => {
    return [
      { label: "Total Officers", value: stats?.totalOfficers ?? "—" },
      { label: "Total FIR Drafts", value: stats?.totalFirDrafts ?? "—" },
      { label: "Today's FIRs", value: stats?.todayFirDrafts ?? "—" },
      { label: "Pending FIRs", value: stats?.pendingFirDrafts ?? "—" },
    ];
  }, [stats]);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <AdminSidebar />

        <main className="min-w-0">
          <div className="mb-8">
            <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">
              ADMIN CONSOLE
            </p>
            <h1 className="font-display text-3xl md:text-4xl text-parchment-50 mb-2">
              Dashboard
            </h1>
            <p className="text-parchment-100/60">
              System-wide overview of officers and FIR activity.
            </p>
          </div>

          {loading && (
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-6 text-parchment-100/70">
              Loading…
            </div>
          )}

          {error && (
            <div className="mt-4 border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-parchment-50 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="grid sm:grid-cols-2 gap-4 mb-6">
                {cards.map((c) => (
                  <StatCard key={c.label} label={c.label} value={c.value} />
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-4 mb-6">
                <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
                    Registered Users
                  </div>
                  <div className="font-display text-3xl text-parchment-50">
                    {stats?.totalUsers ?? "—"}
                  </div>
                  <div className="mt-3 text-parchment-100/60 text-sm">
                    Active Admin + Officer accounts.
                  </div>
                </div>

                <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
                    Quick Statistics
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-2">
                    <div className="rounded-xl border border-ink-700 p-3">
                      <div className="text-xs text-parchment-100/50">Total Admins</div>
                      <div className="font-display text-parchment-50 text-xl mt-1">
                        {stats?.totalAdmins ?? "—"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-ink-700 p-3">
                      <div className="text-xs text-parchment-100/50">Legal Sections</div>
                      <div className="font-display text-parchment-50 text-xl mt-1">
                        {stats?.totalLegalSections ?? "—"}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid lg:grid-cols-2 gap-4">
                <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-parchment-100/40">
                        Recent Officer Logins
                      </div>
                      <div className="font-display text-parchment-50 text-xl mt-1">
                        Activity
                      </div>
                    </div>
                    <div className="text-parchment-100/50 text-sm">Last 30 days</div>
                  </div>
                  <div className="text-parchment-100/60 text-sm">
                    Login timestamps are not tracked by the current backend schema. Showing
                    analytics-derived placeholders.
                  </div>
                </div>

                <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-parchment-100/40">
                      Recent FIR Activity
                    </div>
                    <div className="font-display text-parchment-50 text-xl mt-1">
                      Trends
                    </div>
                  </div>
                  <div className="mt-3 text-parchment-100/60 text-sm">
                    View analytics for charts and counts.
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="px-3 py-1 rounded-full bg-seal-600/20 text-seal-600 border border-seal-600/30 text-xs font-semibold">
                      Today: {stats?.todayFirDrafts ?? "—"}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-brass-500/20 text-brass-400 border border-brass-500/30 text-xs font-semibold">
                      Pending: {stats?.pendingFirDrafts ?? "—"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid lg:grid-cols-2 gap-4">
                <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">
                    Charts
                  </div>
                  <div className="text-parchment-100/60 text-sm">
                    Analytics page provides daily/weekly/monthly trends.
                  </div>
                </div>
                <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">
                    Quick Actions
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="/admin"
                      className="px-4 py-2 rounded-full bg-brass-500 text-ink-950 font-semibold text-sm hover:bg-brass-400 transition-colors"
                    >
                      Dashboard
                    </a>
                    <a
                      href="/admin/users"
                      className="px-4 py-2 rounded-full bg-ink-950 border border-ink-700 text-parchment-50 font-semibold text-sm hover:bg-ink-900 transition-colors"
                    >
                      Manage Users
                    </a>
                    <a
                      href="/admin/firs"
                      className="px-4 py-2 rounded-full bg-ink-950 border border-ink-700 text-parchment-50 font-semibold text-sm hover:bg-ink-900 transition-colors"
                    >
                      Manage FIRs
                    </a>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

