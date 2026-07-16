"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  ADDITIONAL_HPP_FIELDS,
  PCS_PER_PACK,
  PRESET_SCENARIOS,
  PRODUCT_FIELDS,
  QUANTITY_FIELDS,
} from "@/lib/constants";
import { toInputValue } from "@/lib/inputValue";
import { cloneConfig } from "@/lib/presets";
import { syncPackPcs } from "@/lib/quantities";
import type {
  AdditionalHppField,
  DailyQuantities,
  PresetScenarioId,
  ScenarioConfig,
  ScenarioPresets,
} from "@/types";

interface ScenarioEditorProps {
  scenarioId: PresetScenarioId;
  config: ScenarioConfig;
  presets: ScenarioPresets;
  /** Simpan ke localStorage (tombol Simpan) */
  onSave: (config: ScenarioConfig) => boolean;
  onReset: () => void;
  /** Salin dari skenario lain → skenario aktif; return true jika berhasil */
  onCopyFrom: (from: PresetScenarioId) => boolean;
}

function firstOtherScenario(current: PresetScenarioId): PresetScenarioId {
  const other = PRESET_SCENARIOS.find((s) => s.id !== current);
  return (other?.id ?? "low") as PresetScenarioId;
}

export function ScenarioEditor({
  scenarioId,
  config,
  presets,
  onSave,
  onReset,
  onCopyFrom,
}: ScenarioEditorProps) {
  const [draft, setDraft] = useState<ScenarioConfig>(() => cloneConfig(config));
  const [copySource, setCopySource] = useState<PresetScenarioId>(() =>
    firstOtherScenario(scenarioId)
  );
  const [saving, setSaving] = useState(false);
  const [copying, setCopying] = useState(false);

  // Reload draft saat ganti tab / data parent berubah (reset, copy, simpan)
  useEffect(() => {
    setDraft(cloneConfig(config));
  }, [config, scenarioId]);

  // Pastikan sumber salin ≠ skenario aktif (bug: default "mid" saat tab Mid)
  useEffect(() => {
    setCopySource((prev) =>
      prev === scenarioId ? firstOtherScenario(scenarioId) : prev
    );
  }, [scenarioId]);

  const meta = PRESET_SCENARIOS.find((s) => s.id === scenarioId);

  const isDirty = useMemo(() => {
    return JSON.stringify(draft) !== JSON.stringify(cloneConfig(config));
  }, [draft, config]);

  const copyOptions = useMemo(
    () => PRESET_SCENARIOS.filter((s) => s.id !== scenarioId),
    [scenarioId]
  );

  function patchPrices(key: keyof ScenarioConfig["prices"], value: number) {
    setDraft((prev) => ({
      ...prev,
      prices: { ...prev.prices, [key]: value },
    }));
  }

  function patchHpp(key: keyof ScenarioConfig["hpp"], value: number) {
    setDraft((prev) => ({
      ...prev,
      hpp: { ...prev.hpp, [key]: value },
    }));
  }

  function patchHppTambahan(key: AdditionalHppField, value: number) {
    setDraft((prev) => ({
      ...prev,
      hppTambahan: {
        sausSambal: prev.hppTambahan?.sausSambal ?? 0,
        sausTomat: prev.hppTambahan?.sausTomat ?? 0,
        [key]: Math.max(0, value),
      },
    }));
  }

  function patchQuantity(key: "ayamPack" | "nasi" | "addon", value: number) {
    setDraft((prev) => ({
      ...prev,
      quantities: syncPackPcs({
        ...prev.quantities,
        [key]: Math.max(0, value),
      }),
    }));
  }

  function handleSave() {
    setSaving(true);
    // Pastikan pcs sinkron sebelum simpan
    const toSave = {
      ...draft,
      quantities: syncPackPcs(draft.quantities),
    };
    setDraft(toSave);
    onSave(toSave);
    setSaving(false);
  }

  function handleCopy() {
    const from = copySource === scenarioId ? firstOtherScenario(scenarioId) : copySource;
    if (from === scenarioId) return;

    const source = presets[from];
    if (!source) return;

    setCopying(true);
    // 1) Update draft dulu agar UI langsung berubah
    const copied = cloneConfig(source);
    setDraft(copied);
    // 2) Persist ke parent/localStorage
    const ok = onCopyFrom(from);
    if (!ok) {
      // Kembalikan draft ke config aktif jika gagal
      setDraft(cloneConfig(config));
    }
    setCopying(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {meta?.label ?? scenarioId}
            {isDirty && (
              <span className="ml-2 text-xs font-medium text-amber-600 dark:text-amber-400">
                • Belum disimpan
              </span>
            )}
          </h2>
          <p className="text-sm text-slate-400 dark:text-slate-500">{meta?.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/?scenario=${scenarioId}`}>
            <Button variant="secondary" size="sm">
              Preview di Public
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={onReset}>
            Reset Default
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 p-3 sm:flex-row sm:items-center dark:border-slate-200 dark:border-slate-700 ">
        <label
          htmlFor="copy-source"
          className="text-xs font-medium text-slate-600 dark:text-slate-400"
        >
          Salin dari
        </label>
        <select
          id="copy-source"
          value={copySource === scenarioId ? firstOtherScenario(scenarioId) : copySource}
          onChange={(e) => setCopySource(e.target.value as PresetScenarioId)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
        >
          {copyOptions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={copying || copyOptions.length === 0}
          onClick={handleCopy}
        >
          {copying ? "Menyalin…" : `Salin ke ${meta?.label ?? scenarioId}`}
        </Button>
      </div>

      {/* Kuantitas — sumber data Public */}
      <section className="space-y-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Kuantitas Penjualan Harian
          </h3>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            Nilai ini muncul di halaman Public (terkunci) untuk skenario ini.
            Ayam Pcs = Pack × {PCS_PER_PACK}.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {QUANTITY_FIELDS.map((f) => (
            <Input
              key={f.key}
              label={f.label}
              type="number"
              min={0}
              step={1}
              trailing={f.unit}
              value={toInputValue(draft.quantities[f.key])}
              onChange={(e) =>
                patchQuantity(f.key, Number(e.target.value) || 0)
              }
              hint={
                f.key === "ayamPack"
                  ? `→ ${draft.quantities.ayamPcs} pcs ekuivalen`
                  : undefined
              }
            />
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            Harga Jual
          </h3>
          {PRODUCT_FIELDS.map((f) => (
            <Input
              key={`p-${f.key}`}
              label={f.label}
              type="number"
              min={0}
              leading="Rp"
              trailing={`/${f.unit}`}
              value={toInputValue(draft.prices[f.key])}
              onChange={(e) =>
                patchPrices(f.key, Number(e.target.value) || 0)
              }
            />
          ))}
        </section>

        <section className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            HPP / COGS
          </h3>
          {PRODUCT_FIELDS.map((f) => (
            <Input
              key={`h-${f.key}`}
              label={f.label}
              type="number"
              min={0}
              leading="Rp"
              trailing={`/${f.unit}`}
              value={toInputValue(draft.hpp[f.key])}
              onChange={(e) => patchHpp(f.key, Number(e.target.value) || 0)}
            />
          ))}
        </section>
      </div>

      {/* HPP Tambahan — Saus (Rp/hari, × 30 di Public) */}
      <section className="space-y-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400 dark:text-slate-500">
            HPP Tambahan
          </h3>
          <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">
            Saus Sambal & Saus Tomat per hari. Di halaman Public dijumlahkan ke
            HPP produk lalu dikalikan 30 (1 bulan).
          </p>
        </div>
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
              value={toInputValue(draft.hppTambahan?.[f.key] ?? 0)}
              onChange={(e) =>
                patchHppTambahan(f.key, Number(e.target.value) || 0)
              }
            />
          ))}
        </div>
      </section>

      <p className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 px-4 py-3 text-xs text-slate-400 dark:text-slate-500 dark:border-slate-200 dark:border-slate-700  dark:text-slate-500">
        Biaya operasional (Sewa, Listrik, Air, Lainnya) diatur di halaman Public.
      </p>

      {/* Tombol Simpan */}
      <div className="flex flex-col-reverse gap-2 border-t border-slate-200 dark:border-slate-700 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-200 dark:border-slate-700">
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {isDirty
            ? "Ada perubahan yang belum disimpan."
            : "Semua perubahan sudah tersimpan."}
        </p>
        <Button
          type="button"
          size="lg"
          className="w-full sm:w-auto"
          disabled={!isDirty || saving}
          onClick={handleSave}
        >
          {saving ? "Menyimpan…" : "Simpan"}
        </Button>
      </div>
    </div>
  );
}
