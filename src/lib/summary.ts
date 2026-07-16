import { DAYS_PER_MONTH } from "./quantities";
import { DEFAULT_INVESTMENT } from "./investment";
import type { CalculatorResult, InvestmentPackages } from "@/types";

export interface ProfitSummary {
  /** Omzet ekuivalen 30 hari */
  monthlyRevenue: number;
  /** Total HPP bulanan = produk + saus (× 30) */
  monthlyHpp: number;
  monthlyHppProducts: number;
  monthlyHppTambahan: number;
  monthlyGross: number;
  monthlyOperatingCost: number;
  monthlyNett: number;
  /** Gross / Revenue × 100 */
  marginPercent: number;
  /** Bulan balik modal; null jika nett ≤ 0 */
  bepBoothMonths: number | null;
  bepGerobakMonths: number | null;
  investmentBooth: number;
  investmentGerobak: number;
}

/**
 * Ringkasan bulanan + BEP booth/gerobak.
 * BEP (bulan) = harga paket investasi ÷ nett profit bulanan.
 * HPP bulanan = (HPP produk harian + HPP saus harian) × 30.
 */
export function buildProfitSummary(
  result: CalculatorResult,
  investment: InvestmentPackages = DEFAULT_INVESTMENT
): ProfitSummary {
  const monthlyRevenue = result.dailyRevenue * DAYS_PER_MONTH;
  const monthlyHppProducts =
    (result.dailyHppProducts ?? 0) * DAYS_PER_MONTH;
  const monthlyHppTambahan =
    (result.dailyHppTambahan ?? 0) * DAYS_PER_MONTH;
  // Total HPP bulanan = produk + saus (selalu dijumlahkan eksplisit)
  const monthlyHpp = monthlyHppProducts + monthlyHppTambahan;
  const monthlyGross = monthlyRevenue - monthlyHpp;
  const monthlyOperatingCost = result.dailyOperatingCost * DAYS_PER_MONTH;
  const monthlyNett = monthlyGross - monthlyOperatingCost;

  const marginPercent =
    monthlyRevenue > 0 ? (monthlyGross / monthlyRevenue) * 100 : 0;

  const booth = Math.max(0, investment.booth);
  const gerobak = Math.max(0, investment.gerobak);

  const bepBoothMonths =
    monthlyNett > 0 && booth > 0 ? booth / monthlyNett : null;
  const bepGerobakMonths =
    monthlyNett > 0 && gerobak > 0 ? gerobak / monthlyNett : null;

  return {
    monthlyRevenue,
    monthlyHpp,
    monthlyHppProducts,
    monthlyHppTambahan,
    monthlyGross,
    monthlyOperatingCost,
    monthlyNett,
    marginPercent,
    bepBoothMonths,
    bepGerobakMonths,
    investmentBooth: booth,
    investmentGerobak: gerobak,
  };
}
