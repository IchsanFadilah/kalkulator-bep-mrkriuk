"use client";

import { Input } from "@/components/ui/Input";
import { ADDITIONAL_HPP_FIELDS, PRODUCT_FIELDS } from "@/lib/constants";
import { toInputValue } from "@/lib/inputValue";
import type { ScenarioConfig } from "@/types";

interface CustomConfigPanelProps {
  config: ScenarioConfig;
  onChange: (patch: Partial<ScenarioConfig>) => void;
}

/**
 * Mode Custom: harga & HPP sementara.
 * Biaya operasional diisi di form Public (PublicOperatingCostsForm).
 */
export function CustomConfigPanel({ config, onChange }: CustomConfigPanelProps) {
  const hppTambahan = config.hppTambahan ?? {
    sausSambal: 0,
    sausTomat: 0,
  };

  return (
    <div className="rounded-xl border border-dashed border-amber-300/80 bg-amber-50/50 p-4 dark:border-amber-700/50 dark:bg-amber-950/20">
      <div className="mb-3">
        <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
          Mode Custom (simulasi)
        </p>
        <p className="mt-0.5 text-xs text-amber-800/80 dark:text-amber-300/70">
          Harga & HPP di sini sementara. Biaya operasional di section di bawah.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Harga Jual
          </p>
          {PRODUCT_FIELDS.map((f) => (
            <Input
              key={`price-${f.key}`}
              label={f.label}
              type="number"
              min={0}
              leading="Rp"
              value={toInputValue(config.prices[f.key])}
              onChange={(e) =>
                onChange({
                  prices: {
                    ...config.prices,
                    [f.key]: Number(e.target.value) || 0,
                  },
                })
              }
            />
          ))}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            HPP / COGS
          </p>
          {PRODUCT_FIELDS.map((f) => (
            <Input
              key={`hpp-${f.key}`}
              label={f.label}
              type="number"
              min={0}
              leading="Rp"
              value={toInputValue(config.hpp[f.key])}
              onChange={(e) =>
                onChange({
                  hpp: {
                    ...config.hpp,
                    [f.key]: Number(e.target.value) || 0,
                  },
                })
              }
            />
          ))}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
          HPP Tambahan
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {ADDITIONAL_HPP_FIELDS.map((f) => (
            <Input
              key={`ht-${f.key}`}
              label={f.label}
              type="number"
              min={0}
              leading="Rp"
              trailing="/hari"
              hint={f.description}
              value={toInputValue(hppTambahan[f.key])}
              onChange={(e) =>
                onChange({
                  hppTambahan: {
                    ...hppTambahan,
                    [f.key]: Math.max(0, Number(e.target.value) || 0),
                  },
                })
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
