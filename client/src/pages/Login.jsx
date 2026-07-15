import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login as loginApi, getProfile } from "../api/auth.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const navigate = useNavigate();
  const { setToken, setUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const canSubmit = useMemo(() => {
    return email.trim() && password.trim();
  }, [email, password]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);

    try {
      const data = await loginApi({ email: email.trim(), password });
      const token = data?.token;

      if (!token) {
        throw new Error("Login response missing token");
      }

      setToken(token, rememberMe);

      // Update user immediately for Navbar/ProtectedRoute (if backend returned it)
      if (data?.user) setUser(data.user);

      // Best-effort: fetch profile to fill/refresh user if not returned
      try {
        const profile = await getProfile(token);
        if (profile?.user) {
          setUser(profile.user);
        }
      } catch (_) {
        // ignore
      }





      // Role-based routing after login

      const role = data?.user?.role;


      if (role === "Officer") navigate("/dashboard", { replace: true });
      else if (role === "Admin") navigate("/admin", { replace: true });
      else navigate("/login", { replace: true });

    } catch (err) {
      setError(err?.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
<div className="max-w-md mx-auto px-6 py-10">
      <p className="font-mono text-xs tracking-widest text-brass-600 dark:text-brass-400 mb-2">
        NYAYASETU AUTH
      </p>

      <h1 className="font-display text-3xl text-gray-900 dark:text-parchment-50 mb-6">Login</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-2xl p-6 space-y-4"
      >
        {error && (
          <div className="border border-seal-600 bg-seal-700/20 rounded-lg p-3 text-gray-900 dark:text-parchment-50 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs uppercase tracking-wide text-gray-600 dark:text-parchment-100/40 mb-2">
            Email
          </label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-white dark:bg-ink-950 border border-gray-300 dark:border-ink-700 rounded-lg px-4 py-3 text-gray-900 dark:text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wide text-gray-600 dark:text-parchment-100/40 mb-2">
            Password
          </label>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-white dark:bg-ink-950 border border-gray-300 dark:border-ink-700 rounded-lg px-4 py-3 text-gray-900 dark:text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            required
          />
        </div>

        <label className="flex items-center gap-2 text-parchment-100/70 text-sm">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="accent-brass-500"
          />
          Remember Me
        </label>

        <button
          type="submit"
          disabled={loading || !canSubmit}
          className="w-full px-5 py-3 rounded-full bg-brass-500 text-ink-950 font-semibold hover:bg-brass-400 disabled:opacity-50 transition-colors"
        >
          {loading ? "Signing in…" : "Login"}
        </button>

        <p className="text-parchment-100/60 text-sm">
          Don’t have an account?{" "}
          <Link to="/register" className="text-brass-400 hover:text-brass-300">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
}

