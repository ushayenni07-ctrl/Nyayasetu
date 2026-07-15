import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Scale } from "lucide-react";
import { useMemo } from "react";

import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const officerLinks = [
  { to: "/dashboard", label: "Incident Assistant" },
  { to: "/lookup", label: "IPC → BNS Lookup" },
  { to: "/fir", label: "FIR Drafts" },
];

const adminLinks = [
  { to: "/admin", label: "Dashboard" },
  { to: "/admin/users", label: "Manage Users" },
  { to: "/admin/firs", label: "Manage FIRs" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/settings", label: "Settings" },
];

export default function Navbar() {
  const navigate = useNavigate();
  const { token, user, logout, isHydrated } = useAuth();

  const role = user?.role;
  const displayName = user?.name || "User";

  const { links } = useMemo(() => {
    return {
      links: role === "Admin" ? adminLinks : officerLinks,
    };
  }, [role]);

  const linkClass = ({ isActive }) =>
    `px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "text-brass-400 dark:text-parchment-50"
        : "text-gray-700 dark:text-parchment-100/70 hover:text-brass-500 dark:hover:text-parchment-50"
    }`;

  const roleBadge = useMemo(() => {
    if (!role) return null;
    const isAdmin = role === "Admin";
    return (
      <span
        className={`ml-2 inline-flex items-center px-2 py-1 rounded-full border text-xs font-semibold ${
          isAdmin
            ? "bg-brass-500/15 text-brass-300 border-brass-500/30"
            : "bg-seal-600/15 text-seal-200 border-seal-600/30"
        }`}
      >
        {role}
      </span>
    );
  }, [role]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const canRenderAuthedNav = Boolean(token) && isHydrated;

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200/70 dark:border-ink-700 bg-white/80 dark:bg-ink-900/80 backdrop-blur">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-brass-400" />
          <span className="font-display text-lg text-gray-900 dark:text-parchment-50 tracking-wide">
            NyayaSetu
          </span>
        </div>

        {!token ? (
          <nav className="flex items-center gap-2">
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
            <NavLink to="/register" className={linkClass}>
              Register
            </NavLink>
          </nav>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center text-sm text-gray-900 dark:text-parchment-50">
              <span className="font-semibold">{displayName}</span>
              {roleBadge}
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-ink-900 border border-ink-700 hover:bg-ink-800 transition-colors"
            >
              <LogOut className="w-4 h-4 text-parchment-100/70" />
              <span className="text-sm font-medium text-parchment-100/80">
                Logout
              </span>
            </button>
          </div>
        )}
      </div>

      {canRenderAuthedNav && (role === "Admin" || role === "Officer") && (
        <div className="max-w-6xl mx-auto px-6 pb-3 -mt-1">
          <nav className="flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={linkClass}
                end={l.to === "/dashboard" || l.to === "/admin"}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

