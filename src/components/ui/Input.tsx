import { cn } from "@/lib/cn";
import type { InputHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function Input({
  label,
  hint,
  error,
  leading,
  trailing,
  className,
  id,
  value,
  defaultValue,
  ...props
}: InputProps) {
  const inputId = id ?? props.name;
  const isNumber = props.type === "number";

  // Selalu controlled jika `value` dikirim (termasuk ""); hindari undefined
  const controlled =
    value !== undefined
      ? { value: value === null ? "" : value }
      : defaultValue !== undefined
        ? { defaultValue }
        : { value: "" };

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leading && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-400">
            {leading}
          </span>
        )}
        <input
          id={inputId}
          className={cn(
            "w-full rounded-xl border border-slate-200 bg-white py-2.5 text-sm text-slate-900 outline-none transition",
            "placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15",
            "dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100",
            "disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-500",
            "dark:disabled:border-slate-700 dark:disabled:bg-slate-800/60 dark:disabled:text-slate-400",
            "read-only:cursor-default read-only:bg-slate-50 dark:read-only:bg-slate-800/60",
            leading ? "pl-10" : "pl-3",
            trailing ? "pr-12" : "pr-3",
            isNumber && "text-right tabular-nums font-mono",
            error && "border-red-400 focus:border-red-500 focus:ring-red-500/15",
            className
          )}
          inputMode={isNumber ? "decimal" : props.inputMode}
          {...props}
          {...controlled}
        />
        {trailing && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-slate-400">
            {trailing}
          </span>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {hint && !error && (
        <p className="text-xs text-slate-400 dark:text-slate-500">{hint}</p>
      )}
    </div>
  );
}
