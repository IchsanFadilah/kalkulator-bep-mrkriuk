"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { CustomConfigPanel } from "@/components/calculator/CustomConfigPanel";
import { MetricRow } from "@/components/calculator/MetricRow";
import { ManagerSelector } from "@/components/calculator/ManagerSelector";
import { PremisesSelector } from "@/components/calculator/PremisesSelector";
import { PublicOperatingCostsForm } from "@/components/calculator/PublicOperatingCostsForm";
import { ResultSummaryCard } from "@/components/calculator/ResultSummaryCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Toast } from "@/components/ui/Toast";
import { useInvestmentPackages } from "@/hooks/useInvestmentPackages";
import { usePublicCalculator } from "@/hooks/usePublicCalculator";
import { buildInsight } from "@/lib/calculations";
import { PCS_PER_PACK, SCENARIO_OPTIONS } from "@/lib/constants";
import { formatPercent, formatRupiah } from "@/lib/format";
import { toInputValue } from "@/lib/inputValue";
import { buildProfitSummary } from "@/lib/summary";
import type { ScenarioId } from "@/types";

function PublicCalculatorInner() {
  const {
    ready,
    scenario,
    setScenario,
    quantities,
    updateQuantity,
    days,
    setDays,
    baseConfig,
    updateCustomConfig,
    result,
    isCustom,
    inputsLocked,
    pcsLocked,
    premisesType,
    setPremisesType,
    managerType,
    setManagerType,
    laborAmount,
    setLaborAmount,
    publicOpEx,
    setPublicOperatingCosts,
    effectiveDailyOpEx,
    costsDirty,
    saveCosts,
  } = usePublicCalculator();

  const { packages: investment, ready: investmentReady } =
    useInvestmentPackages();

  const [summaryOpen, setSummaryOpen] = useState(false);
  const [savingCosts, setSavingCosts] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  const handleSaveCosts = useCallback(() => {
    setSavingCosts(true);
    const ok = saveCosts();
    setSavingCosts(false);
    if (ok) {
      setToast({
        message: "Biaya operasional berhasil disimpan.",
        tone: "success",
      });
    } else {
      setToast({
        message: "Gagal menyimpan biaya. Coba lagi.",
        tone: "error",
      });
    }
  }, [saveCosts]);

  const summary = useMemo(
    () => buildProfitSummary(result, investment),
    [result, investment],
  );
  const insight = buildInsight(result);

  if (!ready || !investmentReady) {
    return (
      <Card>
        <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-500">Memuat…</p>
      </Card>
    );
  }

  return (
    <>
      <Toast
        message={toast?.message ?? null}
        tone={toast?.tone ?? "success"}
        onClose={() => setToast(null)}
      />

      <Card
        title="Estimasi BEP & Profit"
        description="Simulasikan penjualan harian Ayam, Nasi, dan Add On."
      >
        <div className="space-y-6 ">
          {/* A. Scenario */}
          <Select
            label="Skenario"
            name="scenario"
            value={scenario}
            options={SCENARIO_OPTIONS.map((o) => ({
              value: o.id,
              label: o.label,
            }))}
            onChange={(e) => setScenario(e.target.value as ScenarioId)}
          />

          {!isCustom && (
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Preset Admin · qty terkunci · OpEx ≈{" "}
              <span className="font-mono font-medium text-slate-600 dark:text-slate-300">
                {formatRupiah(effectiveDailyOpEx)}
              </span>
              /hari
              {managerType === "employee" && laborAmount > 0
                ? ` (termasuk gaji ${formatRupiah(laborAmount)}/bulan)`
                : ""}
              . Biaya operasional & gaji diisi per bulan. Pilih{" "}
              <span className="font-medium">Custom</span> untuk mengubah input.
            </p>
          )}

          {isCustom && baseConfig && (
            <CustomConfigPanel
              config={baseConfig}
              onChange={updateCustomConfig}
            />
          )}

          {/* B. Inputs */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Input penjualan (per hari)
              </h3>
              {inputsLocked && (
                <span className="rounded-md bg-slate-50 dark:bg-slate-800/40 px-2 py-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  Terkunci
                </span>
              )}
            </div>

            {/* Ayam: 2 kolom Pack | Pcs */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Ayam Terjual — Pack"
                type="number"
                min={0}
                step={1}
                trailing="pack"
                hint={`1 Pack = ${PCS_PER_PACK} Pcs · mengubah Pack mengisi Pcs otomatis`}
                disabled={inputsLocked}
                readOnly={inputsLocked}
                value={toInputValue(quantities.ayamPack)}
                onChange={(e) =>
                  updateQuantity("ayamPack", Number(e.target.value) || 0)
                }
              />
              <Input
                label="Ayam Terjual — Pcs"
                type="number"
                min={0}
                step={1}
                trailing="pcs"
                hint={`Otomatis: Pack × ${PCS_PER_PACK}`}
                disabled={inputsLocked || pcsLocked}
                readOnly
                value={toInputValue(quantities.ayamPcs)}
                onChange={() => {
                  /* pcs dikunci — diisi dari Pack */
                }}
              />
            </div>

            {/* Nasi + Add Ons: selaras Admin (grid 2 kolom, label sama) */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Nasi Terjual"
                type="number"
                min={0}
                step={1}
                trailing="porsi"
                disabled={inputsLocked}
                readOnly={inputsLocked}
                value={toInputValue(quantities.nasi)}
                onChange={(e) =>
                  updateQuantity("nasi", Number(e.target.value) || 0)
                }
              />
              <Input
                label="Add Ons"
                type="number"
                min={0}
                step={1}
                trailing="porsi"
                disabled={inputsLocked}
                readOnly={inputsLocked}
                value={toInputValue(quantities.addon)}
                onChange={(e) =>
                  updateQuantity("addon", Number(e.target.value) || 0)
                }
              />
            </div>

            <Input
              label="Jumlah Hari (proyeksi)"
              type="number"
              min={1}
              step={1}
              trailing="hari"
              disabled={inputsLocked}
              readOnly={inputsLocked}
              value={toInputValue(days)}
              onChange={(e) =>
                setDays(Math.max(1, Number(e.target.value) || 1))
              }
            />
          </section>

          {/* Tempat Usaha, Pengelola, Biaya Operasional — di bawah proyeksi */}
          <PremisesSelector
            premisesType={premisesType}
            onPremisesTypeChange={setPremisesType}
          />

          <ManagerSelector
            managerType={managerType}
            laborAmount={laborAmount}
            onManagerTypeChange={setManagerType}
            onLaborAmountChange={setLaborAmount}
          />

          <PublicOperatingCostsForm
            costs={publicOpEx}
            premisesType={premisesType}
            managerType={managerType}
            laborAmount={laborAmount}
            onChange={setPublicOperatingCosts}
            dirty={costsDirty}
            onSave={handleSaveCosts}
            saving={savingCosts}
          />

          {/* C. Calculated (ringkas harian) */}
          <section>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Hasil perhitungan
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              <MetricRow
                label="Pendapatan Harian"
                value={formatRupiah(result.dailyRevenue)}
              />
              <MetricRow
                label="Total Penjualan"
                sub={`${result.days} hari`}
                value={formatRupiah(result.periodRevenue)}
              />
              <MetricRow
                label="HPP"
                sub={`produk ${formatRupiah(result.dailyHppProducts * 30)} + saus ${formatRupiah(result.dailyHppTambahan * 30)} · (harian × 30)`}
                value={formatRupiah(
                  // Total bulanan = (HPP produk harian + HPP saus harian) × 30
                  (result.dailyHppProducts + result.dailyHppTambahan) * 30,
                )}
              />
              <MetricRow
                label="Gross Profit"
                sub={`${formatPercent(result.dailyGrossPercent)} · per bulan`}
                value={formatRupiah(result.dailyGross * 30)}
                tone={result.dailyGross >= 0 ? "positive" : "danger"}
              />
              <MetricRow
                label="Biaya Operasional"
                sub="per bulan (input)"
                value={formatRupiah(result.dailyOperatingCost * 30)}
              />
              <MetricRow
                label="Nett Profit"
                sub={`${formatPercent(result.dailyNettPercent)} · per bulan`}
                value={formatRupiah(result.dailyNett * 30)}
                highlight
                tone={result.dailyNett >= 0 ? "positive" : "danger"}
              />
            </div>
          </section>

          {/* D. CTA Ringkasan */}
          <div className="space-y-3">
            <Button
              type="button"
              size="lg"
              className="w-full"
              onClick={() => setSummaryOpen(true)}
            >
              Lihat Ringkasan
            </Button>
            <p className="text-center text-xs leading-relaxed text-slate-400 dark:text-slate-500 dark:text-slate-500">
              {insight}
            </p>
          </div>
        </div>
      </Card>

      {/* Modal Ringkasan Profit & BEP */}
      <Modal
        open={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        title="Hasil Perhitungan"
      >
        <ResultSummaryCard
          summary={summary}
          onClose={() => setSummaryOpen(false)}
        />
      </Modal>
    </>
  );
}

export function PublicCalculator() {
  return (
    <Suspense
      fallback={
        <Card>
          <p className="py-8 text-center text-sm text-slate-400 dark:text-slate-500">Memuat…</p>
        </Card>
      }
    >
      <PublicCalculatorInner />
    </Suspense>
  );
}
