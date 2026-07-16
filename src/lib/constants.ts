import { PCS_PER_PACK } from "./quantities";
import type { PresetScenarioId, ScenarioId } from "@/types";

export const APP_NAME = "Kalkulator BEP";

/**
 * Password admin default hanya untuk dev lokal tanpa .env.
 * Production: set ADMIN_PASSWORD di Vercel Environment Variables.
 * (Nilai di sini tidak dipakai client login — cek di server.)
 */
export const ADMIN_PASSWORD_DEV_FALLBACK = "admin123";

export const STORAGE_KEYS = {
  /** Biaya operasional Public (per browser — tidak shared) */
  publicCosts: "bep_public_costs",
} as const;

/** Re-export agar import dari constants tetap valid */
export { PCS_PER_PACK };

export const SCENARIO_OPTIONS: readonly {
  id: ScenarioId;
  label: string;
}[] = [
  { id: "low", label: "Low" },
  { id: "mid", label: "Mid" },
  { id: "high", label: "High" },
  { id: "super", label: "Super" },
  { id: "custom", label: "Custom" },
] as const;

/** Meta skenario (tidak import seed — hindari circular dependency) */
export const PRESET_SCENARIOS: readonly {
  id: PresetScenarioId;
  label: string;
  description: string;
}[] = [
  {
    id: "low",
    label: "Low",
    description: "Hari sepi — volume rendah, harga kompetitif, OpEx hemat",
  },
  {
    id: "mid",
    label: "Mid",
    description: "Hari normal — harga & volume standar operasional",
  },
  {
    id: "high",
    label: "High",
    description: "Hari ramai — volume naik, sedikit penyesuaian harga & OpEx",
  },
  {
    id: "super",
    label: "Super",
    description: "Peak / weekend — volume maksimal, OpEx tertinggi",
  },
] as const;

export const PRODUCT_FIELDS: readonly {
  key: keyof import("@/types").ProductPrices;
  label: string;
  unit: string;
}[] = [
  { key: "ayamPack", label: "Ayam (Pack)", unit: "pack" },
  { key: "nasi", label: "Nasi", unit: "porsi" },
  { key: "addon", label: "Add On", unit: "porsi" },
] as const;

/** HPP tambahan (saus) — di Admin & Custom; satuan hari, × 30 di Public */
export const ADDITIONAL_HPP_FIELDS: readonly {
  key: keyof import("@/types").AdditionalHpp;
  label: string;
  description: string;
}[] = [
  {
    key: "sausSambal",
    label: "Saus Sambal",
    description: "HPP tambahan per hari — di Public dikalikan 30 (1 bulan)",
  },
  {
    key: "sausTomat",
    label: "Saus Tomat",
    description: "HPP tambahan per hari — di Public dikalikan 30 (1 bulan)",
  },
] as const;

/** Kuantitas yang diisi Admin (tanpa Pcs — auto dari Pack) */
export const QUANTITY_FIELDS: readonly {
  key: "ayamPack" | "nasi" | "addon";
  label: string;
  unit: string;
}[] = [
  { key: "ayamPack", label: "Ayam Terjual — Pack", unit: "pack" },
  { key: "nasi", label: "Nasi Terjual", unit: "porsi" },
  { key: "addon", label: "Add Ons", unit: "porsi" },
] as const;
