"use client";

import { useCallback, useState } from "react";
import { InvestmentPackagesCard } from "@/components/admin/InvestmentPackagesCard";
import { ScenarioEditor } from "@/components/admin/ScenarioEditor";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toast } from "@/components/ui/Toast";
import { useInvestmentPackages } from "@/hooks/useInvestmentPackages";
import { useScenarioPresets } from "@/hooks/useScenarioPresets";
import { PRESET_SCENARIOS } from "@/lib/constants";
import type {
  InvestmentPackages,
  PresetScenarioId,
  ScenarioConfig,
} from "@/types";

interface AdminDashboardProps {
  onLogout: () => void | Promise<void>;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const {
    presets,
    ready: presetsReady,
    toast,
    clearToast,
    showToast,
    saveScenario,
    resetAll,
    resetOne,
    copyFrom,
  } = useScenarioPresets();

  const {
    packages,
    ready: investmentReady,
    save: saveInvestment,
    reset: resetInvestment,
  } = useInvestmentPackages();

  const [active, setActive] = useState<PresetScenarioId>("mid");

  const handleSave = useCallback(
    (cfg: ScenarioConfig) => saveScenario(active, cfg),
    [active, saveScenario]
  );

  const handleSaveInvestment = useCallback(
    async (next: InvestmentPackages) => {
      const ok = await saveInvestment(next);
      if (ok) {
        showToast(
          "Harga paket Booth & Gerobak berhasil disimpan (shared).",
          "success"
        );
      } else {
        showToast(
          "Gagal menyimpan harga paket. Login ulang jika sesi habis.",
          "error"
        );
      }
      return ok;
    },
    [saveInvestment, showToast]
  );

  const handleResetInvestment = useCallback(async () => {
    const ok = await resetInvestment();
    if (ok) {
      showToast("Harga paket direset ke default (shared).", "success");
    }
    return ok;
  }, [resetInvestment, showToast]);

  if (!presetsReady || !investmentReady) {
    return (
      <Card>
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-500">
          Memuat data shared…
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onClose={clearToast}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Atur kuantitas, harga jual, HPP, dan paket Booth/Gerobak. Data{" "}
            <span className="font-medium">shared</span> untuk semua pengunjung.
            Tekan <span className="font-medium">Simpan</span> agar tersimpan di
            server.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void resetAll();
            }}
          >
            Reset Semua
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void onLogout();
            }}
          >
            Keluar
          </Button>
        </div>
      </div>

      <InvestmentPackagesCard
        packages={packages}
        onSave={handleSaveInvestment}
        onReset={handleResetInvestment}
      />

      <Card>
        <SegmentedControl
          label="Skenario"
          value={active}
          options={PRESET_SCENARIOS.map((s) => ({
            value: s.id,
            label: s.label,
          }))}
          onChange={setActive}
          className="mb-6"
        />

        <ScenarioEditor
          scenarioId={active}
          config={presets[active]}
          presets={presets}
          onSave={handleSave}
          onReset={() => resetOne(active)}
          onCopyFrom={(from) => copyFrom(from, active)}
        />
      </Card>
    </div>
  );
}
