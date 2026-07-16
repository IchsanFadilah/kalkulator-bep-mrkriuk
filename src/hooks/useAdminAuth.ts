"use client";

import { useCallback, useEffect, useState } from "react";

/** Auth admin via API + httpOnly cookie (server-side). */
export function useAdminAuth() {
  const [authenticated, setAuthenticated] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [store, setStore] = useState<"redis" | "memory" | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        const data = (await res.json()) as {
          authenticated?: boolean;
          store?: "redis" | "memory";
        };
        if (!cancelled) {
          setAuthenticated(Boolean(data.authenticated));
          if (data.store) setStore(data.store);
        }
      } catch {
        if (!cancelled) setAuthenticated(false);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(async (password: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || "Password salah.");
        setAuthenticated(false);
        return false;
      }
      setAuthenticated(true);
      setError(null);
      return true;
    } catch {
      setError("Gagal terhubung ke server.");
      setAuthenticated(false);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    setAuthenticated(false);
    setError(null);
  }, []);

  return {
    authenticated,
    ready,
    error,
    store,
    login,
    logout,
    clearError: () => setError(null),
  };
}
