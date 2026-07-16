/** Domain types — Kalkulator Estimasi BEP */

export type PresetScenarioId = "low" | "mid" | "high" | "super";
export type ScenarioId = PresetScenarioId | "custom";

/** Harga jual per unit (tanpa Ayam Pcs — pcs hanya ekuivalen qty Pack × 10) */
export interface ProductPrices {
  ayamPack: number;
  nasi: number;
  addon: number;
}

/** HPP / COGS per unit (tanpa Ayam Pcs) */
export interface ProductHpp {
  ayamPack: number;
  nasi: number;
  addon: number;
}

/**
 * HPP tambahan (bumbu/saus) — dijumlahkan ke total HPP harian,
 * lalu × 30 untuk tampilan bulanan di Public.
 * Satuan: Rp per hari.
 */
export interface AdditionalHpp {
  sausSambal: number;
  sausTomat: number;
}

export type AdditionalHppField = keyof AdditionalHpp;

/** Rincian biaya operasional harian (Rp) — tanpa sewa (sewa di Public) */
export interface OperatingCostBreakdown {
  listrik: number;
  air: number;
  lainnya: number;
}

export type OperatingCostField = keyof OperatingCostBreakdown;

/** Konfigurasi lengkap satu skenario (dari Admin) */
export interface ScenarioConfig {
  prices: ProductPrices;
  hpp: ProductHpp;
  /** HPP tambahan: Saus Sambal & Saus Tomat (Rp/hari) — di Public × 30 */
  hppTambahan: AdditionalHpp;
  /** Rincian biaya operasional per hari */
  operatingCosts: OperatingCostBreakdown;
  /**
   * Kuantitas penjualan harian default untuk Public (preset terkunci).
   * ayamPcs selalu = ayamPack × 10.
   */
  quantities: DailyQuantities;
}

export type ScenarioPresets = Record<PresetScenarioId, ScenarioConfig>;

/** Kuantitas penjualan harian (input user) */
export interface DailyQuantities {
  ayamPack: number;
  ayamPcs: number;
  nasi: number;
  addon: number;
}

/** Hasil perhitungan harian + periode */
export interface CalculatorResult {
  dailyRevenue: number;
  /** Total HPP harian = produk + saus tambahan */
  dailyHpp: number;
  /** HPP produk harian saja (qty × unit) */
  dailyHppProducts: number;
  /** HPP tambahan harian (saus sambal + tomat) */
  dailyHppTambahan: number;
  dailyGross: number;
  dailyGrossPercent: number;
  dailyOperatingCost: number;
  dailyNett: number;
  dailyNettPercent: number;

  periodRevenue: number;
  periodHpp: number;
  periodGross: number;
  periodNett: number;
  days: number;

  /** Contribution Margin Ratio = dailyGross / dailyRevenue */
  cmRatio: number;
  /** BEP revenue harian = dailyOpEx / cmRatio; null jika CM ≤ 0 */
  bepRevenue: number | null;
  marginOfSafety: number | null;
  marginOfSafetyPercent: number | null;
  /** true jika dailyRevenue ≥ bepRevenue */
  isBreakEven: boolean;
}

export type ProductField = keyof ProductPrices;

/** Status kepemilikan tempat usaha di Public */
export type PremisesType = "owned" | "rent";

/** Pengelola usaha di Public */
export type ManagerType = "self" | "employee";

/**
 * Rincian OpEx di halaman Public (bisa diedit user).
 * Sewa hanya relevan jika Tempat Usaha = Sewa.
 */
export interface PublicOperatingCosts {
  sewa: number;
  listrik: number;
  air: number;
  lainnya: number;
}

/** Harga paket investasi (Admin) — untuk BEP Booth & Gerobak */
export interface InvestmentPackages {
  /** Modal / harga paket booth */
  booth: number;
  /** Modal / harga paket gerobak */
  gerobak: number;
}
