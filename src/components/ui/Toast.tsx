"use client";

import { useEffect } from "react";
import { cn } from "@/lib/cn";

export type ToastTone = "success" | "error" | "info";

interface ToastProps {
  message: string | null;
  tone?: ToastTone;
  onClose: () => void;
  durationMs?: number;
}

const toneClass: Record<ToastTone, string> = {
  success:
    "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-100",
  error:
    "border-red-200 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/90 dark:text-red-100",
  info: "border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100",
};

/**
 * Toast notifikasi sederhana (tanpa library).
 */
export function Toast({
  message,
  tone = "success",
  onClose,
  durationMs = 2800,
}: ToastProps) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(t);
  }, [message, durationMs, onClose]);

  if (!message) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4 sm:top-6"
      role="status"
      aria-live="polite"
    >
      <div
        className={cn(
          "pointer-events-auto flex max-w-md items-start gap-3 rounded-xl border px-4 py-3 shadow-lg",
          "animate-[fadeUp_0.2s_ease-out]",
          toneClass[tone]
        )}
      >
        {tone === "success" && (
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </span>
        )}
        <p className="text-sm font-medium leading-snug">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="ml-1 shrink-0 rounded-md p-0.5 opacity-60 transition hover:opacity-100"
          aria-label="Tutup"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
