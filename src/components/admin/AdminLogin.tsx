"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

interface AdminLoginProps {
  error: string | null;
  onLogin: (password: string) => boolean | Promise<boolean>;
  onClearError?: () => void;
}

export function AdminLogin({ error, onLogin, onClearError }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="mx-auto w-full max-w-md pt-4 sm:pt-10">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">
          Masuk untuk mengatur parameter skenario (shared untuk semua user)
        </p>
      </div>
      <Card title="Login" description="Password admin diperlukan">
        <form
          className="flex flex-col gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setSubmitting(true);
            try {
              await onLogin(password);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            error={error ?? undefined}
            onChange={(e) => {
              setPassword(e.target.value);
              onClearError?.();
            }}
          />
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={submitting}
          >
            {submitting ? "Memeriksa…" : "Masuk"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
