"use client";

import { cn } from "@/lib/cn";
import type { PremisesType } from "@/types";

interface PremisesSelectorProps {
  premisesType: PremisesType;
  onPremisesTypeChange: (type: PremisesType) => void;
}

const OPTIONS: { value: PremisesType; label: string; hint: string }[] = [
  {
    value: "owned",
    label: "Milik Sendiri",
    hint: "Tidak ada biaya sewa",
  },
  {
    value: "rent",
    label: "Sewa Tempat",
    hint: "Isi nilai sewa di Biaya Operasional",
  },
];

/** Pilihan Tempat Usaha — input sewa ada di form Biaya Operasional */
export function PremisesSelector({
  premisesType,
  onPremisesTypeChange,
}: PremisesSelectorProps) {
  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Tempat Usaha
      </h3>

      <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
        {OPTIONS.map((opt) => {
          const checked = premisesType === opt.value;
          return (
            <label
              key={opt.value}
              className={cn(
                "flex flex-1 cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition",
                checked
                  ? "border-blue-500 bg-blue-50/80 ring-1 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-950/30"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600",
              )}
            >
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                checked={checked}
                onChange={() => onPremisesTypeChange(opt.value)}
                aria-describedby={`premises-hint-${opt.value}`}
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  {opt.label}
                </span>
                <span
                  id={`premises-hint-${opt.value}`}
                  className="mt-0.5 block text-xs text-slate-400 dark:text-slate-500"
                >
                  {opt.hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </section>
  );
}
