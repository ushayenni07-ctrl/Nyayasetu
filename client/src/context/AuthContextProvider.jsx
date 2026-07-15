import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { getProfile } from "../api/auth.js";
import { AuthContext, TOKEN_KEY, USER_KEY } from "./AuthContext.jsx";

function readToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

function readUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function AuthContextProvider({ children }) {
  const [token, setTokenState] = useState(null);
  const [user, setUserState] = useState(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const hydrationDoneRef = useRef(false);

  useEffect(() => {
    if (hydrationDoneRef.current) return;
    hydrationDoneRef.current = true;

    const storedToken = readToken();
    const storedUser = readUser();

    // Restore immediately so Navbar can render instantly.
    setTokenState(storedToken);
    setUserState(storedUser);

    if (storedToken && !storedUser) {
      getProfile(storedToken)
        .then((res) => {
          const nextUser = res?.user || null;
          if (nextUser) {
            localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
            setUserState(nextUser);
          }
        })
        .catch(() => {
          // token might be invalid/expired
          localStorage.removeItem(TOKEN_KEY);
          sessionStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
          setTokenState(null);
          setUserState(null);
        })
        .finally(() => {
          setIsHydrated(true);
        });
    } else {
      setIsHydrated(true);
    }
  }, []);

  const setToken = useCallback((nextToken, options = {}) => {
    const { rememberMe = true } = options;

    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);

    if (nextToken) {
      if (rememberMe) localStorage.setItem(TOKEN_KEY, nextToken);
      else sessionStorage.setItem(TOKEN_KEY, nextToken);
    }

    setTokenState(nextToken);
  }, []);

  const setUser = useCallback((nextUser) => {
    if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    else localStorage.removeItem(USER_KEY);
    setUserState(nextUser);

    // Login path: if user is set, we consider hydration done.
    setIsHydrated(true);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    setTokenState(null);
    setUserState(null);
    setIsHydrated(true);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isHydrated,
      setToken,
      setUser,
      logout,
    }),
    [token, user, isHydrated, setToken, setUser, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

