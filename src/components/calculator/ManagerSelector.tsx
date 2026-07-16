"use client";

import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { toInputValue } from "@/lib/inputValue";
import type { ManagerType } from "@/types";

interface ManagerSelectorProps {
  managerType: ManagerType;
  /** Gaji per bulan */
  laborAmount: number;
  onManagerTypeChange: (type: ManagerType) => void;
  onLaborAmountChange: (value: number) => void;
}

const OPTIONS: { value: ManagerType; label: string; hint: string }[] = [
  {
    value: "self",
    label: "Sendiri",
    hint: "Dikelola sendiri — tanpa gaji karyawan",
  },
  {
    value: "employee",
    label: "Karyawan",
    hint: "Isi gaji / upah karyawan bulanan",
  },
];

/**
 * Pilihan Pengelola Usaha — eksklusif (satu aktif).
 * Input gaji hanya muncul jika "Karyawan" dipilih (satuan: per bulan).
 */
export function ManagerSelector({
  managerType,
  laborAmount,
  onManagerTypeChange,
  onLaborAmountChange,
}: ManagerSelectorProps) {
  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        Pengelola Usaha
      </h3>

      <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
        {OPTIONS.map((opt) => {
          const checked = managerType === opt.value;
          return (
            <label
              key={opt.value}
              className={cn(
                "flex flex-1 cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-3 transition",
                checked
                  ? "border-blue-500 bg-blue-50/80 ring-1 ring-blue-500/30 dark:border-blue-500 dark:bg-blue-950/30"
                  : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-slate-600"
              )}
            >
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                checked={checked}
                onChange={() => onManagerTypeChange(opt.value)}
                aria-describedby={`manager-hint-${opt.value}`}
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                  {opt.label}
                </span>
                <span
                  id={`manager-hint-${opt.value}`}
                  className="mt-0.5 block text-xs text-slate-400 dark:text-slate-500"
                >
                  {opt.hint}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {managerType === "employee" && (
        <Input
          label="Nilai Gaji Karyawan"
          name="laborAmount"
          type="number"
          min={0}
          leading="Rp"
          trailing="/bulan"
          placeholder="0"
          value={toInputValue(laborAmount)}
          onChange={(e) =>
            onLaborAmountChange(Math.max(0, Number(e.target.value) || 0))
          }
          hint="Default 0. Simpan lewat tombol Simpan Biaya di bawah."
        />
      )}
    </section>
  );
}
