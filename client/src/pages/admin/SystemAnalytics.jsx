import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "./AdminSidebar.jsx";
import { getAdminAnalytics } from "../../api/adminApi.js";

function ChartBar({ label, value, max }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex items-center gap-3">
      <div className="w-24 text-xs text-parchment-100/60 truncate">{label}</div>
      <div className="flex-1 h-3 bg-ink-950 border border-ink-700 rounded-full overflow-hidden">
        <div className="h-full bg-brass-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="w-14 text-right text-xs text-parchment-50/80">{value}</div>
    </div>
  );
}

export default function SystemAnalytics() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function run() {
      try {
        setLoading(true);
        const res = await getAdminAnalytics();
        if (!mounted) return;
        setData(res);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || "Failed to load analytics");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, []);

  const daily = data?.firPerDay || [];
  const weekly = useMemo(() => {
    // Approximate weekly buckets from daily (7-day sums)
    const buckets = [];
    for (let i = 0; i < daily.length; i += 7) {
      const chunk = daily.slice(i, i + 7);
      const sum = chunk.reduce((a, x) => a + (x.count || 0), 0);
      const label = chunk[0]?.date || "";
      buckets.push({ label, value: sum });
    }
    return buckets.slice(-4);
  }, [daily]);

  const monthly = data?.firPerMonth || [];

  const dailyMax = Math.max(1, ...daily.map((x) => x.count || 0));
  const monthlyMax = Math.max(1, ...monthly.map((x) => x.count || 0));
  const weeklyMax = Math.max(1, ...weekly.map((x) => x.value || 0));

  const categoryStats = data?.mostUsedSections || [];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <AdminSidebar />
        <main className="min-w-0">
          <div className="mb-8">
            <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">ADMIN</p>
            <h1 className="font-display text-3xl text-parchment-50 mb-2">Analytics</h1>
            <p className="text-parchment-100/60">Daily/Weekly/Monthly FIR counts and category statistics.</p>
          </div>

          {loading && (
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-6 text-parchment-100/70">Loading…</div>
          )}
          {error && (
            <div className="mb-4 border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-parchment-50 text-sm">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="grid lg:grid-cols-2 gap-4 mb-6">
                <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Daily FIR count</div>
                  <div className="space-y-3">
                    {daily.slice(-10).reverse().map((x) => (
                      <ChartBar key={x.date} label={x.date.slice(5)} value={x.count || 0} max={dailyMax} />
                    ))}
                  </div>
                </section>

                <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Weekly FIR count</div>
                  <div className="space-y-3">
                    {weekly.slice().reverse().map((x, idx) => (
                      <ChartBar key={idx} label={x.label.slice(5)} value={x.value || 0} max={weeklyMax} />
                    ))}
                  </div>
                </section>
              </div>

              <div className="grid lg:grid-cols-2 gap-4 mb-6">
                <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Monthly FIR count</div>
                  <div className="space-y-3">
                    {monthly.slice().reverse().map((x) => (
                      <ChartBar key={x.month} label={x.month.slice(5)} value={x.count || 0} max={monthlyMax} />
                    ))}
                  </div>
                </section>

                <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                  <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Crime category statistics</div>
                  {categoryStats.length === 0 ? (
                    <div className="text-parchment-100/60 text-sm">No category data available.</div>
                  ) : (
                    <div className="space-y-3">
                      {categoryStats.map((s) => (
                        <div key={s.bnsSection} className="flex items-center justify-between gap-4">
                          <div className="text-parchment-50 text-sm font-medium">BNS {s.bnsSection}</div>
                          <div className="text-parchment-100/60 text-sm">{s.count} uses</div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Officer activity</div>
                <div className="text-parchment-100/60 text-sm">
                  Current backend analytics provides most-used sections and aggregated FIR counts. Officer-level activity will require additional tracking.
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

