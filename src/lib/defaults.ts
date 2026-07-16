/**
 * Re-export seed sebagai default aplikasi.
 */

import {
  SEED_DEFAULT_DAYS,
  SEED_DEFAULT_LABOR,
  SEED_DEFAULT_QUANTITIES,
  SEED_DEFAULT_RENT,
  SEED_PRESETS,
} from "./seed";
import { syncPackPcs } from "./quantities";
import type { DailyQuantities, PresetScenarioId, ScenarioPresets } from "@/types";

export const DEFAULT_PRESETS: ScenarioPresets = SEED_PRESETS;

export const DEFAULT_QUANTITIES: DailyQuantities = syncPackPcs(
  SEED_DEFAULT_QUANTITIES
);

export const DEFAULT_DAYS = SEED_DEFAULT_DAYS;

export const DEFAULT_RENT = SEED_DEFAULT_RENT;

export const DEFAULT_LABOR = SEED_DEFAULT_LABOR;

/** Kuantitas default skenario dari seed (fallback) */
export function getSeedQuantities(scenario: PresetScenarioId): DailyQuantities {
  return syncPackPcs(SEED_PRESETS[scenario].quantities);
}
