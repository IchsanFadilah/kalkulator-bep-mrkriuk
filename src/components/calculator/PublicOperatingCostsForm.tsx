"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toInputValue } from "@/lib/inputValue";
import {
  PUBLIC_OPERATING_COST_FIELDS,
  sumPublicOperatingCosts,
} from "@/lib/operatingCosts";
import type { ManagerType, PremisesType, PublicOperatingCosts } from "@/types";

interface PublicOperatingCostsFormProps {
  costs: PublicOperatingCosts;
  premisesType: PremisesType;
  managerType: ManagerType;
  /** Gaji karyawan per bulan (jika managerType = employee) */
  laborAmount: number;
  onChange: (costs: PublicOperatingCosts) => void;
  /** Ada perubahan belum disimpan ke localStorage */
  dirty?: boolean;
  /** Simpan semua biaya (gaji, sewa, listrik, air, lainnya, tipe tempat/pengelola) */
  onSave?: () => void;
  saving?: boolean;
}

/**
 * Rincian Biaya Operasional di Public (semua per bulan).
 * Default input = 0. Simpan via tombol "Simpan Biaya".
 */
export function PublicOperatingCostsForm({
  costs,
  premisesType,
  managerType,
  laborAmount,
  onChange,
  dirty = false,
  onSave,
  saving = false,
}: PublicOperatingCostsFormProps) {
  const showSewa = premisesType === "rent";
  const includeLabor = managerType === "employee";
  const laborMonthly = includeLabor ? Math.max(0, laborAmount) : 0;

  const total = useMemo(() => {
    return sumPublicOperatingCosts(costs) + laborMonthly;
  }, [costs, laborMonthly]);

  function patchField(key: keyof PublicOperatingCosts, value: number) {
    const next: PublicOperatingCosts = {
      ...costs,
      [key]: Math.max(0, value),
    };
    if (!showSewa) next.sewa = 0;
    onChange(next);
  }

  const fields = PUBLIC_OPERATING_COST_FIELDS.filter(
    (f) => f.key !== "sewa" || showSewa
  );

  const totalHintParts = [
    showSewa ? "Sewa" : null,
    "Listrik",
    "Air",
    "Lainnya",
    includeLabor ? "Gaji karyawan" : null,
  ].filter(Boolean);

  return (
    <section className="space-y-3">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Biaya Operasional
        </h3>
        <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
          Total = {totalHintParts.join(" + ")} (per bulan). Default 0 — tekan{" "}
          <span className="font-medium text-slate-400 dark:text-slate-500">Simpan Biaya</span> agar
          tersimpan.
          {!showSewa ? " Sewa tidak dihitung (milik sendiri)." : ""}
          {!includeLabor ? " Gaji tidak dihitung (dikelola sendiri)." : ""}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {fields.map((f) => (
          <Input
            key={f.key}
            label={f.label}
            type="number"
            min={0}
            leading="Rp"
            trailing="/bulan"
            placeholder="0"
            hint={f.description}
            value={toInputValue(costs[f.key])}
            onChange={(e) => patchField(f.key, Number(e.target.value) || 0)}
          />
        ))}

        {includeLabor && (
          <Input
            label="Gaji Karyawan"
            type="number"
            min={0}
            leading="Rp"
            trailing="/bulan"
            placeholder="0"
            value={toInputValue(laborMonthly)}
            readOnly
            disabled
            hint="Dari Pengelola Usaha — Nilai Gaji Karyawan"
          />
        )}

        <Input
          label="Total Biaya Operasional"
          type="number"
          min={0}
          leading="Rp"
          trailing="/bulan"
          value={toInputValue(total)}
          readOnly
          disabled
          hint="Otomatis dihitung (per bulan) — tidak bisa diedit."
          className="font-semibold"
        />
      </div>

      {onSave && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {dirty ? (
              <span className="font-medium text-amber-600 dark:text-amber-400">
                Ada perubahan belum disimpan.
              </span>
            ) : (
              <span>Biaya tersimpan.</span>
            )}
          </p>
          <Button
            type="button"
            disabled={!dirty || saving}
            onClick={onSave}
            className="w-full sm:w-auto"
          >
            {saving ? "Menyimpan…" : "Simpan Biaya"}
          </Button>
        </div>
      )}
    </section>
  );
}
