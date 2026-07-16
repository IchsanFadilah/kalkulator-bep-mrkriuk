import { DAYS_PER_MONTH, syncPackPcs } from "./quantities";
import type {
  AdditionalHpp,
  DailyQuantities,
  ProductHpp,
  ScenarioConfig,
} from "@/types";

function money(n: unknown): number {
  const v = Number(n);
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

export interface DailyHppBreakdown {
  /** HPP produk harian: Σ (qty × HPP unit) */
  fromProducts: number;
  /** HPP tambahan harian: Saus Sambal + Saus Tomat (input Admin per hari) */
  fromTambahan: number;
  /** Total HPP harian */
  total: number;
  /** Rincian produk harian */
  products: {
    ayamPack: number;
    nasi: number;
    addon: number;
  };
  /** Rincian tambahan harian (nilai input Admin) */
  tambahanDaily: AdditionalHpp;
}

/**
 * Jumlahkan semua HPP yang diinput Admin ke total HPP harian.
 *
 * Produk (variable) — selaras omzet:
 *   ayamPack × HPP pack + nasi × HPP nasi + addon × HPP addon
 *   (qty Ayam Pcs = pack × 10 hanya tampilan, tidak dihitung HPP terpisah)
 *
 * Tambahan (per hari, lalu × 30 di Public untuk bulanan):
 *   Saus Sambal + Saus Tomat  (Rp/hari)
 *
 * Public HPP bulanan = total harian × 30
 */
export function computeDailyHpp(
  quantities: DailyQuantities,
  config: Pick<ScenarioConfig, "hpp" | "hppTambahan">
): DailyHppBreakdown {
  const q = syncPackPcs(quantities);
  const hpp: ProductHpp = {
    ayamPack: money(config.hpp?.ayamPack),
    nasi: money(config.hpp?.nasi),
    addon: money(config.hpp?.addon),
  };

  const tambahanDaily: AdditionalHpp = {
    sausSambal: money(config.hppTambahan?.sausSambal),
    sausTomat: money(config.hppTambahan?.sausTomat),
  };
  const fromTambahan = tambahanDaily.sausSambal + tambahanDaily.sausTomat;

  // HPP produk × qty (ayam = pack saja)
  const products = {
    ayamPack: money(q.ayamPack) * hpp.ayamPack,
    nasi: money(q.nasi) * hpp.nasi,
    addon: money(q.addon) * hpp.addon,
  };

  const fromProducts =
    products.ayamPack + products.nasi + products.addon;

  return {
    fromProducts,
    fromTambahan,
    total: fromProducts + fromTambahan,
    products,
    tambahanDaily,
  };
}

/** HPP ekuivalen 1 bulan (30 hari) — yang ditampilkan di Public */
export function computeMonthlyHpp(
  quantities: DailyQuantities,
  config: Pick<ScenarioConfig, "hpp" | "hppTambahan">
): number {
  const d = computeDailyHpp(quantities, config);
  // Semua komponen harian (produk + saus) × 30
  return d.total * DAYS_PER_MONTH;
}
