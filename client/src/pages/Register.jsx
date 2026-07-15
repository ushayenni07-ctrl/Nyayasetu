
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as registerApi } from "../api/auth.js";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Officer");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const canSubmit = useMemo(() => {
    return (
      name.trim() &&
      email.trim() &&
      role &&
      password.trim() &&
      confirmPassword.trim() &&
      password === confirmPassword
    );
  }, [name, email, role, password, confirmPassword]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);

    try {
      await registerApi({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
      });

      navigate("/login", { replace: true });
    } catch (err) {
      setError(err?.response?.data?.error || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
<div className="max-w-md mx-auto px-6 py-10">
<p className="font-mono text-xs tracking-widest text-brass-600 dark:text-brass-400 mb-2">
        NYAYASETU AUTH
      </p>

<h1 className="font-display text-3xl text-gray-900 dark:text-parchment-50 mb-6">Register</h1>

      <form
        onSubmit={handleSubmit}
className="bg-white dark:bg-ink-900 border border-gray-300 dark:border-ink-700 rounded-2xl p-6 space-y-4"
      >
        {error && (
          <div className="border border-seal-600 bg-seal-700/20 rounded-lg p-3 text-parchment-50 text-sm">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Name
          </label>
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Email
          </label>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
          >
            <option value="Officer">Officer</option>
            <option value="Admin">Admin</option>
          </select>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Password
          </label>
          <input
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wide text-parchment-100/40 mb-2">
            Confirm Password
          </label>
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter password"
            className="w-full bg-ink-950 border border-ink-700 rounded-lg px-4 py-3 text-parchment-50 focus:outline-none focus:ring-2 focus:ring-brass-500"
            required
          />
          {confirmPassword && password !== confirmPassword && (
            <p className="text-yellow-300 text-xs mt-2">
              Passwords do not match.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading || !canSubmit}
          className="w-full px-5 py-3 rounded-full bg-brass-500 text-ink-950 font-semibold hover:bg-brass-400 disabled:opacity-50 transition-colors"
        >
          {loading ? "Creating account…" : "Register"}
        </button>

        <p className="text-parchment-100/60 text-sm">
          Already have an account?{" "}
          <Link to="/login" className="text-brass-400 hover:text-brass-300">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}

