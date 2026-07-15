import React, { createContext, useContext } from "react";

// Public interface for Auth state.
// Actual provider lives in AuthContextProvider.jsx.
const AuthContext = createContext(null);

export const TOKEN_KEY = "nyayasetu_token";
export const USER_KEY = "nyayasetu_user";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}

export { AuthContext };

