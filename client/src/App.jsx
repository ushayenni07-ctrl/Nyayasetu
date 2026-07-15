import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Lookup from "./pages/Lookup.jsx";
import FirGenerator from "./pages/FirGenerator.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import ManageUsers from "./pages/admin/ManageUsers.jsx";
import ManageFIRs from "./pages/admin/ManageFIRs.jsx";
import SystemAnalytics from "./pages/admin/SystemAnalytics.jsx";
import Settings from "./pages/admin/Settings.jsx";

export default function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-ink-950 text-gray-900 dark:text-parchment-100 dossier-grain">
      <Navbar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="Officer">
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="Admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/lookup"
          element={
            <ProtectedRoute role="Officer">
              <Lookup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/fir"
          element={
            <ProtectedRoute role="Officer">
              <FirGenerator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="Admin">
              <ManageUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/firs"
          element={
            <ProtectedRoute role="Admin">
              <ManageFIRs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute role="Admin">
              <SystemAnalytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute role="Admin">
              <Settings />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}




