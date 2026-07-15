import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";

export default function ProtectedRoute({ children, role }) {
  const location = useLocation();
  const { token, user, isHydrated } = useAuth();

  if (!isHydrated) {
    // Prevent flicker; navbar/content won't be role-aware until hydrated.
    return null;
  }

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const userRole = user?.role;

  if (role && userRole !== role) {
    if (userRole === "Officer") return <Navigate to="/dashboard" replace />;
    if (userRole === "Admin") return <Navigate to="/admin" replace />;
    return <Navigate to="/login" replace />;
  }

  // Cross-role guard for direct URL navigation.
  if (userRole === "Officer" && location.pathname.startsWith("/admin")) {
    return <Navigate to="/dashboard" replace />;
  }

  if (userRole === "Admin" && location.pathname.startsWith("/dashboard")) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

