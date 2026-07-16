import { cn } from "@/lib/cn";

interface MetricRowProps {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  tone?: "default" | "positive" | "danger" | "muted";
}

export function MetricRow({
  label,
  value,
  sub,
  highlight,
  tone = "default",
}: MetricRowProps) {
  return (
    <div
      className={cn(
        "flex items-baseline justify-between gap-3 py-2.5",
        highlight && "rounded-xl bg-slate-50 px-3 py-3 dark:bg-slate-800/50"
      )}
    >
      <div className="min-w-0">
        <p
          className={cn(
            "text-sm",
            highlight
              ? "font-semibold text-slate-900 dark:text-slate-100"
              : "text-slate-600 dark:text-slate-400"
          )}
        >
          {label}
        </p>
        {sub && (
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sub}</p>
        )}
      </div>
      <p
        className={cn(
          "shrink-0 text-right font-mono text-sm font-semibold tabular-nums sm:text-base",
          tone === "positive" && "text-emerald-600 dark:text-emerald-400",
          tone === "danger" && "text-red-600 dark:text-red-400",
          tone === "muted" && "text-slate-500",
          tone === "default" &&
            (highlight
              ? "text-blue-600 dark:text-blue-400"
              : "text-slate-900 dark:text-slate-100"),
          highlight && "text-base sm:text-lg"
        )}
      >
        {value}
      </p>
    </div>
  );
}
