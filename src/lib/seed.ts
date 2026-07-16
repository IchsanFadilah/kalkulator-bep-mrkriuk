/**
 * Seed data aplikasi Kalkulator BEP.
 */

import { syncPackPcs } from "./quantities";
import type {
  AdditionalHpp,
  DailyQuantities,
  OperatingCostBreakdown,
  PresetScenarioId,
  ScenarioConfig,
  ScenarioPresets,
} from "@/types";

const EMPTY_HPP_TAMBAHAN: AdditionalHpp = {
  sausSambal: 0,
  sausTomat: 0,
};

function scenario(
  prices: ScenarioConfig["prices"],
  hpp: ScenarioConfig["hpp"],
  operatingCosts: OperatingCostBreakdown,
  quantities: Partial<DailyQuantities>,
  hppTambahan: AdditionalHpp = EMPTY_HPP_TAMBAHAN
): ScenarioConfig {
  return {
    prices: { ...prices },
    hpp: { ...hpp },
    hppTambahan: { ...hppTambahan },
    operatingCosts: { ...operatingCosts },
    quantities: syncPackPcs(quantities),
  };
}

function opex(
  listrik: number,
  air: number,
  lainnya: number
): OperatingCostBreakdown {
  return { listrik, air, lainnya };
}

const BASE_PRICES = {
  ayamPack: 90_000,
  nasi: 5_000,
  addon: 3_000,
} as const;

const BASE_HPP = {
  ayamPack: 54_000,
  nasi: 2_000,
  addon: 1_200,
} as const;

export const SEED_PRESETS: ScenarioPresets = {
  low: scenario(
    {
      ayamPack: 85_000,
      nasi: 4_500,
      addon: 2_500,
    },
    {
      ayamPack: 52_000,
      nasi: 1_800,
      addon: 1_000,
    },
    // OpEx per bulan
    opex(900_000, 300_000, 600_000), // total 1.8 jt
    { ayamPack: 2, nasi: 12, addon: 4 }
  ),

  mid: scenario(
    { ...BASE_PRICES },
    { ...BASE_HPP },
    opex(1_350_000, 450_000, 900_000), // total 2.7 jt
    { ayamPack: 5, nasi: 30, addon: 10 }
  ),

  high: scenario(
    {
      ayamPack: 95_000,
      nasi: 5_000,
      addon: 3_500,
    },
    {
      ayamPack: 56_000,
      nasi: 2_000,
      addon: 1_300,
    },
    opex(1_800_000, 750_000, 1_350_000), // total 3.9 jt
    { ayamPack: 10, nasi: 55, addon: 20 }
  ),

  super: scenario(
    {
      ayamPack: 100_000,
      nasi: 5_500,
      addon: 4_000,
    },
    {
      ayamPack: 58_000,
      nasi: 2_200,
      addon: 1_500,
    },
    opex(2_700_000, 900_000, 2_100_000), // total 5.7 jt
    { ayamPack: 18, nasi: 90, addon: 35 }
  ),
};

/** Default sewa bulanan di Public (saat pilih "Sewa") — mulai dari 0 */
export const SEED_DEFAULT_RENT = 0;

/** Default gaji karyawan bulanan di Public (saat pilih "Karyawan") — mulai dari 0 */
export const SEED_DEFAULT_LABOR = 0;

export const SEED_DEFAULT_QUANTITIES: DailyQuantities =
  SEED_PRESETS.mid.quantities;

export const SEED_QUANTITIES_BY_SCENARIO: Record<
  PresetScenarioId,
  DailyQuantities
> = {
  low: SEED_PRESETS.low.quantities,
  mid: SEED_PRESETS.mid.quantities,
  high: SEED_PRESETS.high.quantities,
  super: SEED_PRESETS.super.quantities,
};

export const SEED_DEFAULT_DAYS = 30;

export const SEED_INVESTMENT = {
  booth: 50_000_000,
  gerobak: 25_000_000,
} as const;

export const SEED_SCENARIO_META: Record<
  PresetScenarioId,
  { label: string; description: string }
> = {
  low: { label: "Low", description: "Hari sepi" },
  mid: { label: "Mid", description: "Hari normal" },
  high: { label: "High", description: "Hari ramai" },
  super: { label: "Super", description: "Peak / weekend" },
};
