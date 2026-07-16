"use client";

import { useCallback, useEffect, useState } from "react";
import { ADMIN_PASSWORD, STORAGE_KEYS } from "@/lib/constants";
import { getItem, removeItem, setItem } from "@/lib/storage";

/** Auth admin sederhana (session via localStorage) */
export function useAdminAuth() {
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setAuthenticated(getItem(STORAGE_KEYS.adminAuth) === "1");
    setReady(true);
  }, []);

  const login = useCallback((password: string) => {
    if (password === ADMIN_PASSWORD) {
      setItem(STORAGE_KEYS.adminAuth, "1");
      setAuthenticated(true);
      setError(null);
      return true;
    }
    setError("Password salah.");
    return false;
  }, []);

  const logout = useCallback(() => {
    removeItem(STORAGE_KEYS.adminAuth);
    setAuthenticated(false);
    setError(null);
  }, []);

  return { authenticated, ready, error, login, logout, clearError: () => setError(null) };
}
