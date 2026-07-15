import { useState } from "react";
import AdminSidebar from "./AdminSidebar.jsx";

export default function Settings() {
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Backend wiring for changing admin password not present in current codebase.
  // Keep UI consistent while providing a clear message.
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  function handleLogout() {
    localStorage.removeItem("nyayasetu_token");
    localStorage.removeItem("nyayasetu_user");
    sessionStorage.removeItem("nyayasetu_token");
    window.location.href = "/login";
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <AdminSidebar />

        <main className="min-w-0">
          <div className="mb-8">
            <p className="font-mono text-xs tracking-widest text-brass-400 mb-2">ADMIN</p>
            <h1 className="font-display text-3xl text-parchment-50 mb-2">Settings</h1>
            <p className="text-parchment-100/60">System configuration and account management.</p>
          </div>

          {error && (
            <div className="mb-4 border border-red-500/30 bg-red-600/20 rounded-lg p-4 text-red-200 text-sm">{error}</div>
          )}
          {success && (
            <div className="mb-4 border border-seal-600 bg-seal-700/20 rounded-lg p-4 text-parchment-50 text-sm">{success}</div>
          )}

          <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5 mb-4">
            <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Change Admin Password</div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">Current password</label>
                <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">New password</label>
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50" />
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                disabled
                className="px-5 py-2.5 rounded-full bg-ink-950 border border-ink-700 text-parchment-100/40 font-semibold"
              >
                Update Password
              </button>
              <div className="text-parchment-100/60 text-sm pt-2">
                Backend endpoint for password change is not present in the current project.
              </div>
            </div>
          </section>

          <section className="grid md:grid-cols-2 gap-4 mb-4">
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">System Information</div>
              <div className="text-parchment-100/60 text-sm">Version: N/A</div>
            </div>
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Database Status</div>
              <div className="text-parchment-100/60 text-sm">Check server logs.</div>
            </div>
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Gemini Status</div>
              <div className="text-parchment-100/60 text-sm">N/A</div>
            </div>
            <div className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
              <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">MongoDB Status</div>
              <div className="text-parchment-100/60 text-sm">N/A</div>
            </div>
          </section>

          <section className="bg-ink-900 border border-ink-700 rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wide text-parchment-100/40 mb-3">Logout</div>
            <button type="button" onClick={handleLogout} className="px-5 py-2.5 rounded-full bg-brass-500 text-ink-950 font-semibold hover:bg-brass-400 transition-colors">
              Logout
            </button>
          </section>
        </main>
      </div>
    </div>
  );
}

