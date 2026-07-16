"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { calculateBep } from "@/lib/calculations";
import { DEFAULT_DAYS, getSeedQuantities } from "@/lib/defaults";
import { getEffectiveDailyOperatingCost } from "@/lib/operatingCosts";
import { cloneConfig, loadPresets } from "@/lib/presets";
import {
  DEFAULT_PUBLIC_COSTS_STATE,
  EMPTY_PUBLIC_COSTS,
  loadPublicCosts,
  publicCostsEqual,
  savePublicCosts,
  type PublicCostsState,
} from "@/lib/publicCosts";
import { packToPcs, syncPackPcs } from "@/lib/quantities";
import { useScenarioPresets } from "@/hooks/useScenarioPresets";
import type {
  DailyQuantities,
  ManagerType,
  PremisesType,
  PresetScenarioId,
  PublicOperatingCosts,
  ScenarioConfig,
  ScenarioId,
  ScenarioPresets,
} from "@/types";

function isPreset(id: ScenarioId): id is PresetScenarioId {
  return id === "low" || id === "mid" || id === "high" || id === "super";
}

/** Ambil qty dari preset Admin; fallback seed */
function quantitiesFromPreset(
  source: ScenarioPresets,
  id: PresetScenarioId
): DailyQuantities {
  const q = source[id]?.quantities;
  return q ? syncPackPcs(q) : getSeedQuantities(id);
}

function toCostsState(
  premisesType: PremisesType,
  managerType: ManagerType,
  laborAmount: number,
  publicOpEx: PublicOperatingCosts
): PublicCostsState {
  return {
    premisesType,
    managerType,
    laborAmount: managerType === "employee" ? Math.max(0, laborAmount) : 0,
    costs: {
      sewa: premisesType === "rent" ? Math.max(0, publicOpEx.sewa) : 0,
      listrik: Math.max(0, publicOpEx.listrik),
      air: Math.max(0, publicOpEx.air),
      lainnya: Math.max(0, publicOpEx.lainnya),
    },
  };
}

/**
 * OpEx efektif harian =
 *   (sewa + listrik + air + lainnya + gaji bulanan*) / 30
 * *gaji hanya jika Pengelola = Karyawan (input per bulan).
 *
 * Default Gaji/Sewa/Listrik/Air/Lainnya = 0.
 * Persist via tombol Simpan Biaya → localStorage.
 */
export function usePublicCalculator() {
  const searchParams = useSearchParams();
  const { presets, ready } = useScenarioPresets();

  const [scenario, setScenarioState] = useState<ScenarioId>("mid");
  const [quantities, setQuantities] = useState<DailyQuantities>(() =>
    getSeedQuantities("mid")
  );
  const [days, setDaysState] = useState(DEFAULT_DAYS);
  const [customConfig, setCustomConfig] = useState<ScenarioConfig | null>(null);

  const [premisesType, setPremisesTypeState] =
    useState<PremisesType>("owned");
  const [managerType, setManagerTypeState] = useState<ManagerType>("self");
  const [laborAmount, setLaborAmountState] = useState(0);

  const [publicOpEx, setPublicOpEx] =
    useState<PublicOperatingCosts>(EMPTY_PUBLIC_COSTS);

  /** Baseline tersimpan (untuk dirty check Simpan Biaya) */
  const [savedCosts, setSavedCosts] = useState<PublicCostsState>(
    DEFAULT_PUBLIC_COSTS_STATE
  );
  const [costsReady, setCostsReady] = useState(false);

  const isCustom = scenario === "custom";
  const inputsLocked = !isCustom;

  const baseConfig: ScenarioConfig = useMemo(() => {
    // Selalu lewat cloneConfig agar hppTambahan (saus) ter-merge & aman
    const raw =
      scenario === "custom" && customConfig
        ? customConfig
        : isPreset(scenario)
          ? presets[scenario]
          : presets.mid;
    return cloneConfig(raw);
  }, [scenario, customConfig, presets]);

  // Load biaya tersimpan (sekali) — default semua 0 jika belum ada
  useEffect(() => {
    const loaded = loadPublicCosts();
    setPremisesTypeState(loaded.premisesType);
    setManagerTypeState(loaded.managerType);
    setLaborAmountState(loaded.laborAmount);
    setPublicOpEx(loaded.costs);
    setSavedCosts(loaded);
    setCostsReady(true);
  }, []);

  // Sync qty dari Admin (setelah load / simpan / ganti skenario)
  useEffect(() => {
    if (!ready) return;
    if (isPreset(scenario)) {
      const source = presets[scenario]?.quantities ? presets : loadPresets();
      setQuantities(quantitiesFromPreset(source, scenario));
    }
  }, [ready, scenario, presets]);

  useEffect(() => {
    if (!ready) return;
    const q = searchParams.get("scenario");
    if (q && isPreset(q as ScenarioId)) {
      const id = q as PresetScenarioId;
      setScenarioState(id);
      setQuantities(quantitiesFromPreset(loadPresets(), id));
      setDaysState(DEFAULT_DAYS);
      setCustomConfig(null);
    }
  }, [searchParams, ready]);

  const activeConfig = baseConfig;

  const currentCostsState = useMemo(
    () => toCostsState(premisesType, managerType, laborAmount, publicOpEx),
    [premisesType, managerType, laborAmount, publicOpEx]
  );

  const costsDirty = useMemo(
    () => !publicCostsEqual(currentCostsState, savedCosts),
    [currentCostsState, savedCosts]
  );

  const effectiveDailyOpEx = useMemo(
    () =>
      getEffectiveDailyOperatingCost(publicOpEx, managerType, laborAmount),
    [publicOpEx, managerType, laborAmount]
  );

  const setScenario = useCallback(
    (next: ScenarioId) => {
      if (next === "custom") {
        const seedConfig = isPreset(scenario)
          ? presets[scenario]
          : customConfig ?? presets.mid;
        setCustomConfig(cloneConfig(seedConfig));
        if (isPreset(scenario)) {
          setQuantities(quantitiesFromPreset(presets, scenario));
        } else {
          setQuantities((prev) => syncPackPcs(prev));
        }
        setScenarioState("custom");
        return;
      }

      setScenarioState(next);
      setQuantities(quantitiesFromPreset(presets, next));
      setDaysState(DEFAULT_DAYS);
      setCustomConfig(null);
    },
    [scenario, presets, customConfig]
  );

  const setPremisesType = useCallback((type: PremisesType) => {
    setPremisesTypeState(type);
    setPublicOpEx((prev) => ({
      ...prev,
      // Sewa default 0 saat pilih Sewa; 0 saat milik sendiri
      sewa: type === "rent" ? Math.max(0, prev.sewa) : 0,
    }));
  }, []);

  const setPublicOperatingCosts = useCallback(
    (costs: PublicOperatingCosts) => {
      setPublicOpEx({
        sewa: premisesType === "rent" ? Math.max(0, costs.sewa) : 0,
        listrik: Math.max(0, costs.listrik),
        air: Math.max(0, costs.air),
        lainnya: Math.max(0, costs.lainnya),
      });
    },
    [premisesType]
  );

  const setManagerType = useCallback((type: ManagerType) => {
    setManagerTypeState(type);
    if (type === "self") {
      // Gaji tidak dipakai; biarkan nilai di state (bisa 0) — saat simpan di-nol-kan
      // Saat switch ke employee, gaji tetap (default 0)
    }
  }, []);

  const setLaborAmount = useCallback((value: number) => {
    setLaborAmountState(Math.max(0, value));
  }, []);

  /** Simpan Tempat Usaha, Pengelola, Gaji, Sewa, Listrik, Air, Lainnya */
  const saveCosts = useCallback((): boolean => {
    const state = toCostsState(
      premisesType,
      managerType,
      laborAmount,
      publicOpEx
    );
    const ok = savePublicCosts(state);
    if (ok) {
      setSavedCosts(state);
      // Samakan state runtime dengan yang dinormalisasi saat save
      setPremisesTypeState(state.premisesType);
      setManagerTypeState(state.managerType);
      setLaborAmountState(state.laborAmount);
      setPublicOpEx(state.costs);
    }
    return ok;
  }, [premisesType, managerType, laborAmount, publicOpEx]);

  const updateQuantity = useCallback(
    (field: keyof DailyQuantities, value: number) => {
      if (!isCustom) return;
      const n = Math.max(0, value);
      setQuantities((prev) => {
        if (field === "ayamPack") {
          return syncPackPcs({ ...prev, ayamPack: n });
        }
        if (field === "ayamPcs") {
          return { ...prev, ayamPcs: packToPcs(prev.ayamPack) };
        }
        return { ...prev, [field]: n };
      });
    },
    [isCustom]
  );

  const setDays = useCallback(
    (value: number) => {
      if (!isCustom) return;
      setDaysState(Math.max(1, value));
    },
    [isCustom]
  );

  const updateCustomConfig = useCallback(
    (patch: Partial<ScenarioConfig>) => {
      if (!isCustom) return;
      setCustomConfig((prev) => {
        const base = prev ?? cloneConfig(presets.mid);
        return {
          prices: { ...base.prices, ...patch.prices },
          hpp: { ...base.hpp, ...patch.hpp },
          hppTambahan: patch.hppTambahan
            ? {
                ...base.hppTambahan,
                ...patch.hppTambahan,
              }
            : { ...base.hppTambahan },
          operatingCosts: patch.operatingCosts
            ? { ...base.operatingCosts, ...patch.operatingCosts }
            : { ...base.operatingCosts },
          quantities: patch.quantities
            ? syncPackPcs(patch.quantities)
            : syncPackPcs(base.quantities),
        };
      });
    },
    [isCustom, presets.mid]
  );

  const result = useMemo(
    () => calculateBep(quantities, activeConfig, days, effectiveDailyOpEx),
    [quantities, activeConfig, days, effectiveDailyOpEx]
  );

  return {
    ready: ready && costsReady,
    scenario,
    setScenario,
    quantities,
    updateQuantity,
    days,
    setDays,
    activeConfig,
    baseConfig,
    customConfig,
    updateCustomConfig,
    result,
    isCustom,
    inputsLocked,
    pcsLocked: true as const,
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
  };
}
