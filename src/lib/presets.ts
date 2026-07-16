import { DEFAULT_PRESETS } from "./defaults";
import { STORAGE_KEYS } from "./constants";
import { mergeOperatingCosts, sumOperatingCosts } from "./operatingCosts";
import { syncPackPcs } from "./quantities";
import { getJson, setJson } from "./storage";
import type {
  AdditionalHpp,
  DailyQuantities,
  PresetScenarioId,
  ProductField,
  ProductHpp,
  ProductPrices,
  ScenarioConfig,
  ScenarioPresets,
} from "@/types";

const PRODUCT_KEYS: ProductField[] = ["ayamPack", "nasi", "addon"];

const HPP_TAMBAHAN_KEYS: (keyof AdditionalHpp)[] = [
  "sausSambal",
  "sausTomat",
];

function mergePrices(
  raw: Partial<ProductPrices> | undefined,
  fallback: ProductPrices
): ProductPrices {
  const base = { ...fallback };
  if (!raw) return base;
  for (const key of PRODUCT_KEYS) {
    const v = Number(raw[key]);
    if (Number.isFinite(v) && v >= 0) base[key] = v;
  }
  return base;
}

function mergeHpp(
  raw: Partial<ProductHpp> | undefined,
  fallback: ProductHpp
): ProductHpp {
  const base = { ...fallback };
  if (!raw) return base;
  for (const key of PRODUCT_KEYS) {
    const v = Number(raw[key]);
    if (Number.isFinite(v) && v >= 0) base[key] = v;
  }
  return base;
}

function mergeHppTambahan(
  raw: Partial<AdditionalHpp> | undefined,
  fallback: AdditionalHpp
): AdditionalHpp {
  const base = { ...fallback };
  if (!raw) return base;
  for (const key of HPP_TAMBAHAN_KEYS) {
    const v = Number(raw[key]);
    if (Number.isFinite(v) && v >= 0) base[key] = v;
  }
  return base;
}

function mergeQuantities(
  raw: Partial<DailyQuantities> | undefined,
  fallback: DailyQuantities
): DailyQuantities {
  return syncPackPcs({
    ayamPack:
      raw?.ayamPack != null && Number.isFinite(Number(raw.ayamPack))
        ? Number(raw.ayamPack)
        : fallback.ayamPack,
    nasi:
      raw?.nasi != null && Number.isFinite(Number(raw.nasi))
        ? Number(raw.nasi)
        : fallback.nasi,
    addon:
      raw?.addon != null && Number.isFinite(Number(raw.addon))
        ? Number(raw.addon)
        : fallback.addon,
  });
}

type LegacyConfig = Partial<ScenarioConfig> & {
  dailyOperatingCost?: number;
};

function mergeConfig(
  raw: LegacyConfig | undefined,
  fallback: ScenarioConfig
): ScenarioConfig {
  const legacyTotal =
    raw && "dailyOperatingCost" in raw && raw.operatingCosts == null
      ? Number(raw.dailyOperatingCost)
      : undefined;

  return {
    prices: mergePrices(raw?.prices, fallback.prices),
    hpp: mergeHpp(raw?.hpp, fallback.hpp),
    hppTambahan: mergeHppTambahan(raw?.hppTambahan, fallback.hppTambahan),
    operatingCosts: mergeOperatingCosts(
      raw?.operatingCosts,
      fallback.operatingCosts,
      Number.isFinite(legacyTotal) ? legacyTotal : undefined
    ),
    quantities: mergeQuantities(raw?.quantities, fallback.quantities),
  };
}

export function mergePresets(
  raw: Partial<ScenarioPresets> | null
): ScenarioPresets {
  const ids: PresetScenarioId[] = ["low", "mid", "high", "super"];
  const result = {} as ScenarioPresets;
  for (const id of ids) {
    result[id] = mergeConfig(
      raw?.[id] as LegacyConfig | undefined,
      DEFAULT_PRESETS[id]
    );
  }
  return result;
}

export function loadPresets(): ScenarioPresets {
  const stored = getJson<Partial<ScenarioPresets> | null>(
    STORAGE_KEYS.scenarioPresets,
    null
  );
  return mergePresets(stored);
}

export function savePresets(presets: ScenarioPresets): boolean {
  return setJson(STORAGE_KEYS.scenarioPresets, presets);
}

export function cloneConfig(config: ScenarioConfig): ScenarioConfig {
  return mergeConfig(config, DEFAULT_PRESETS.mid);
}

export function seedPresetsToStorage(): ScenarioPresets {
  const seeded = mergePresets(DEFAULT_PRESETS);
  savePresets(seeded);
  return seeded;
}

export function configDailyOpEx(config: ScenarioConfig): number {
  return sumOperatingCosts(config.operatingCosts);
}
