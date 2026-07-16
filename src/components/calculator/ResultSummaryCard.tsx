"use client";

import { cn } from "@/lib/cn";
import { formatBepMonths, formatPercent, formatRupiah } from "@/lib/format";
import type { ProfitSummary } from "@/lib/summary";

interface ResultSummaryCardProps {
  summary: ProfitSummary;
  onClose?: () => void;
  className?: string;
}

function Row({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3.5">
      <span className="text-[15px] text-slate-600 dark:text-slate-400">
        {label}
      </span>
      <span
        className={cn(
          "text-right font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100",
          valueClass
        )}
      >
        {value}
      </span>
    </div>
  );
}

/**
 * Kartu ringkasan profit & BEP — desain sesuai mockup.
 */
export function ResultSummaryCard({
  summary,
  onClose,
  className,
}: ResultSummaryCardProps) {
  const nettPositive = summary.monthlyNett >= 0;

  return (
    <div
      className={cn(
        "rounded-[1.25rem] border border-slate-100 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-7",
        "dark:border-slate-700 dark:bg-slate-900 dark:shadow-none",
        className
      )}
    >
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Hasil Perhitungan
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Ringkasan profit dan break-even point
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Tutup"
          >
            <svg
              className="h-5 w-5"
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
        )}
      </div>

      {/* RINGKASAN */}
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Ringkasan
        </h3>
        <span className="text-xs text-slate-400">
          Margin {formatPercent(summary.marginPercent, 1)}
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        <Row
          label="Total Penjualan Bulanan"
          value={formatRupiah(summary.monthlyRevenue)}
        />
        <Row
          label="HPP produk"
          value={formatRupiah(summary.monthlyHppProducts)}
        />
        <Row
          label="HPP saus (tambahan)"
          value={formatRupiah(summary.monthlyHppTambahan)}
        />
        <Row
          label="HPP total (produk + saus)"
          value={formatRupiah(
            summary.monthlyHppProducts + summary.monthlyHppTambahan
          )}
        />
        <Row
          label="Gross Profit"
          value={formatRupiah(summary.monthlyGross)}
          valueClass={
            summary.monthlyGross >= 0
              ? undefined
              : "text-red-600 dark:text-red-400"
          }
        />
        <Row
          label="Biaya Operasional"
          value={formatRupiah(summary.monthlyOperatingCost)}
        />
      </div>

      {/* Nett Profit highlight */}
      <div className="mt-2 rounded-2xl bg-slate-50 px-4 py-3.5 dark:bg-slate-800/60">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold text-slate-900 dark:text-slate-100">
            Nett Profit
          </span>
          <span
            className={cn(
              "text-lg font-bold tabular-nums tracking-tight sm:text-xl",
              nettPositive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            )}
          >
            {formatRupiah(summary.monthlyNett)}
          </span>
        </div>
      </div>

      {/* BREAK-EVEN POINT */}
      <h3 className="mb-3 mt-7 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Break-even Point
      </h3>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-slate-50 px-4 py-4 dark:bg-slate-800/50">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            BEP Booth
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
            {formatBepMonths(summary.bepBoothMonths)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Modal {formatRupiah(summary.investmentBooth)}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-50 px-4 py-4 dark:bg-slate-800/50">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            BEP Gerobak
          </p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-50">
            {formatBepMonths(summary.bepGerobakMonths)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Modal {formatRupiah(summary.investmentGerobak)}
          </p>
        </div>
      </div>
    </div>
  );
}
