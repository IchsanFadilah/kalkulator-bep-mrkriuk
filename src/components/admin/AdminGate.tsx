"use client";

import type { ReactNode } from "react";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export function AdminGate({ children: _unused }: { children?: ReactNode }) {
  void _unused;
  const { authenticated, ready, error, login, logout, clearError } =
    useAdminAuth();

  if (!ready) {
    return (
      <p className="py-12 text-center text-sm text-slate-400 dark:text-slate-500">Memuat…</p>
    );
  }

  if (!authenticated) {
    return (
      <AdminLogin error={error} onLogin={login} onClearError={clearError} />
    );
  }

  return <AdminDashboard onLogout={logout} />;
}
