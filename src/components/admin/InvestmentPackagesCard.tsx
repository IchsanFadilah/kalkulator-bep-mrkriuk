"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { DEFAULT_INVESTMENT } from "@/lib/investment";
import type { InvestmentPackages } from "@/types";

interface InvestmentPackagesCardProps {
  packages: InvestmentPackages;
  onSave: (packages: InvestmentPackages) => boolean | Promise<boolean>;
  onReset: () => boolean | Promise<boolean>;
}

interface DraftPackages {
  booth: string;
  gerobak: string;
}

function normalizeMoney(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? Math.round(value) : 0;
  }
  if (typeof value === "string") {
    const digits = value.replace(/[^\d]/g, "");
    if (!digits) return 0;
    const n = Number(digits);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}

function normalizePackages(packages: InvestmentPackages): InvestmentPackages {
  return {
    booth: normalizeMoney(packages.booth),
    gerobak: normalizeMoney(packages.gerobak),
  };
}

function toDraft(packages: InvestmentPackages): DraftPackages {
  const booth = normalizeMoney(packages.booth);
  const gerobak = normalizeMoney(packages.gerobak);
  return {
    booth: booth > 0 ? String(booth) : "",
    gerobak: gerobak > 0 ? String(gerobak) : "",
  };
}

function sanitizeMoneyInput(raw: string): string {
  return raw.replace(/[^\d]/g, "");
}

/**
 * Card Admin: harga paket Booth & Gerobak untuk hitung BEP di Ringkasan Public.
 */
export function InvestmentPackagesCard({
  packages,
  onSave,
  onReset,
}: InvestmentPackagesCardProps) {
  const incoming = useMemo(
    () => normalizePackages(packages),
    // Bandingkan nilai primitif — bukan referensi object
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [packages.booth, packages.gerobak]
  );

  /**
   * Baseline = nilai terakhir yang sudah disimpan.
   * Dirty dihitung dari draft vs baseline (bukan vs packages prop),
   * agar status bersih langsung setelah Simpan berhasil.
   */
  const [baseline, setBaseline] = useState<InvestmentPackages>(incoming);
  const [draft, setDraft] = useState<DraftPackages>(() => toDraft(incoming));
  const [saving, setSaving] = useState(false);

  // Sync dari parent hanya jika parent berbeda dari baseline (load / tab lain)
  useEffect(() => {
    if (
      incoming.booth === baseline.booth &&
      incoming.gerobak === baseline.gerobak
    ) {
      return;
    }
    setBaseline(incoming);
    setDraft(toDraft(incoming));
    // Hanya bereaksi ke perubahan nilai tersimpan dari parent
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming.booth, incoming.gerobak]);

  const draftValues = useMemo(
    () => ({
      booth: normalizeMoney(draft.booth),
      gerobak: normalizeMoney(draft.gerobak),
    }),
    [draft.booth, draft.gerobak]
  );

  const isDirty =
    draftValues.booth !== baseline.booth ||
    draftValues.gerobak !== baseline.gerobak;

  async function handleSave() {
    setSaving(true);
    const next: InvestmentPackages = {
      booth: Math.max(0, draftValues.booth),
      gerobak: Math.max(0, draftValues.gerobak),
    };
    try {
      const ok = await onSave(next);
      if (ok) {
        setBaseline(next);
        setDraft(toDraft(next));
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    const next = normalizePackages(DEFAULT_INVESTMENT);
    const ok = await onReset();
    if (ok) {
      setBaseline(next);
      setDraft(toDraft(next));
    }
  }

  return (
    <Card
      title="Harga Paket Booth & Gerobak"
      description="Modal investasi untuk menghitung BEP (waktu balik modal) di Ringkasan Public."
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Harga Paket Booth"
            name="booth"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            leading="Rp"
            className="text-right font-mono tabular-nums"
            value={draft.booth}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                booth: sanitizeMoneyInput(e.target.value),
              }))
            }
            hint="Modal / harga paket model booth"
          />
          <Input
            label="Harga Paket Gerobak"
            name="gerobak"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            leading="Rp"
            className="text-right font-mono tabular-nums"
            value={draft.gerobak}
            onChange={(e) =>
              setDraft((p) => ({
                ...p,
                gerobak: sanitizeMoneyInput(e.target.value),
              }))
            }
            hint="Modal / harga paket model gerobak"
          />
        </div>

        <p className="text-xs text-slate-400 dark:text-slate-500">
          Rumus: BEP (bulan) = Harga paket ÷ Nett profit bulanan.
          {isDirty && (
            <span className="ml-1 font-medium text-amber-600 dark:text-amber-400">
              Ada perubahan belum disimpan.
            </span>
          )}
        </p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={handleReset}>
            Reset Default
          </Button>
          <Button
            type="button"
            disabled={!isDirty || saving}
            onClick={handleSave}
          >
            {saving ? "Menyimpan…" : "Simpan Paket"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
