import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, LayoutDashboard, Users, FileText, LineChart, Settings } from "lucide-react";

export default function AdminSidebar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("nyayasetu_token");
    localStorage.removeItem("nyayasetu_user");
    sessionStorage.removeItem("nyayasetu_token");
    navigate("/login", { replace: true });
  }

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-brass-500/20 text-brass-400 border border-brass-500/30"
        : "text-parchment-100/70 hover:text-parchment-100 bg-ink-900/0"
    }`;

  return (
    <aside className="w-full lg:w-[260px]">
      <div className="bg-ink-900 border border-ink-700 rounded-2xl p-4">
        <div className="font-mono text-xs tracking-widest text-brass-400 mb-3">
          ADMIN
        </div>

        <nav className="space-y-1">
          <NavLink to="/admin" end className={linkClass}>
            <LayoutDashboard className="w-4 h-4" />
            Dashboard
          </NavLink>

          <NavLink to="/admin/users" className={linkClass}>
            <Users className="w-4 h-4" />
            Manage Officers
          </NavLink>

          <NavLink to="/admin/firs" className={linkClass}>
            <FileText className="w-4 h-4" />
            Manage FIRs
          </NavLink>

          <NavLink to="/admin/analytics" className={linkClass}>
            <LineChart className="w-4 h-4" />
            Analytics
          </NavLink>

          <NavLink to="/admin/settings" className={linkClass}>
            <Settings className="w-4 h-4" />
            Settings
          </NavLink>
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 w-full flex items-center gap-2 justify-center px-4 py-2 rounded-xl bg-ink-950 border border-ink-700 hover:bg-ink-900 transition-colors"
        >
          <LogOut className="w-4 h-4 text-parchment-100/70" />
          <span className="text-parchment-100/80 text-sm font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
}

