import { computeDailyHpp } from "./hpp";
import { DAYS_PER_MONTH, syncPackPcs } from "./quantities";
import type {
  CalculatorResult,
  DailyQuantities,
  ScenarioConfig,
} from "@/types";

function money(n: unknown): number {
  const v = Number(n);
  return Number.isFinite(v) && v >= 0 ? v : 0;
}

/**
 * Rumus BEP — qty & harga per hari; OpEx override = harian
 * (OpEx public diisi per bulan lalu ÷ 30 di getEffectiveDailyOperatingCost).
 *
 * HPP total harian = HPP produk (qty × unit) + HPP tambahan saus (Rp/hari).
 * HPP bulanan Public = HPP harian × 30
 *   = (produk + Saus Sambal + Saus Tomat) × 30.
 */
export function calculateBep(
  quantities: DailyQuantities,
  config: ScenarioConfig,
  days: number,
  /** OpEx harian efektif (sudah termasuk konversi bulanan÷30 + gaji) */
  dailyOperatingCostOverride?: number
): CalculatorResult {
  const synced = syncPackPcs(quantities);
  const q = {
    ayamPack: money(synced.ayamPack),
    nasi: money(synced.nasi),
    addon: money(synced.addon),
  };

  const { prices } = config;
  const opExDaily =
    dailyOperatingCostOverride != null
      ? Math.max(0, dailyOperatingCostOverride)
      : money(
          ((config.operatingCosts?.listrik ?? 0) +
            (config.operatingCosts?.air ?? 0) +
            (config.operatingCosts?.lainnya ?? 0)) /
            DAYS_PER_MONTH
        );

  const periodDays = Math.max(1, Math.floor(money(days) || days) || 1);

  // Omzet: pack + nasi + addon (pcs ekuivalen pack, tidak dihitung ganda)
  const dailyRevenue =
    q.ayamPack * money(prices.ayamPack) +
    q.nasi * money(prices.nasi) +
    q.addon * money(prices.addon);

  // Total HPP = HPP produk + HPP tambahan (saus) — keduanya masuk Public
  const hppBreakdown = computeDailyHpp(synced, {
    hpp: config.hpp,
    hppTambahan: config.hppTambahan ?? { sausSambal: 0, sausTomat: 0 },
  });
  const dailyHppProducts = hppBreakdown.fromProducts;
  const dailyHppTambahan = hppBreakdown.fromTambahan;
  const dailyHpp = dailyHppProducts + dailyHppTambahan;

  const dailyGross = dailyRevenue - dailyHpp;
  const dailyNett = dailyGross - opExDaily;

  const dailyGrossPercent =
    dailyRevenue > 0 ? (dailyGross / dailyRevenue) * 100 : 0;
  const dailyNettPercent =
    dailyRevenue > 0 ? (dailyNett / dailyRevenue) * 100 : 0;

  const cmRatio = dailyRevenue > 0 ? dailyGross / dailyRevenue : 0;

  const bepRevenue = cmRatio > 0 ? opExDaily / cmRatio : null;

  const marginOfSafety =
    bepRevenue != null ? dailyRevenue - bepRevenue : null;

  const marginOfSafetyPercent =
    marginOfSafety != null && dailyRevenue > 0
      ? (marginOfSafety / dailyRevenue) * 100
      : null;

  const isBreakEven =
    bepRevenue != null ? dailyRevenue >= bepRevenue : false;

  // Periode N hari
  const periodHpp = dailyHpp * periodDays;

  return {
    dailyRevenue,
    dailyHpp,
    dailyHppProducts,
    dailyHppTambahan,
    dailyGross,
    dailyGrossPercent,
    dailyOperatingCost: opExDaily,
    dailyNett,
    dailyNettPercent,
    periodRevenue: dailyRevenue * periodDays,
    periodHpp,
    periodGross: dailyGross * periodDays,
    periodNett: dailyNett * periodDays,
    days: periodDays,
    cmRatio,
    bepRevenue,
    marginOfSafety,
    marginOfSafetyPercent,
    isBreakEven,
  };
}

/** Insight singkat berbasis hasil */
export function buildInsight(result: CalculatorResult): string {
  if (result.dailyRevenue <= 0) {
    return "Isi kuantitas penjualan untuk melihat proyeksi BEP dan profit.";
  }
  if (result.cmRatio <= 0) {
    return "Contribution margin ≤ 0. Harga jual belum menutup HPP — sesuaikan harga atau COGS.";
  }
  if (!result.isBreakEven && result.bepRevenue != null) {
    const gap = result.bepRevenue - result.dailyRevenue;
    return `Belum BEP. Butuh tambahan omzet harian sekitar ${Math.round(gap).toLocaleString("id-ID")} agar impas.`;
  }
  if (
    result.marginOfSafetyPercent != null &&
    result.marginOfSafetyPercent < 15
  ) {
    return "Sudah BEP, tapi Margin of Safety masih tipis (<15%). Pertimbangkan menaikkan volume atau menekan biaya.";
  }
  if (result.dailyNett > 0) {
    return `Usaha sehat: BEP tercapai dengan MoS ${result.marginOfSafetyPercent?.toFixed(0) ?? "—"}%. Proyeksi nett ${result.days} hari positif.`;
  }
  return "Gross profit ada, tetapi nett masih tertekan biaya operasional. Evaluasi biaya harian.";
}
