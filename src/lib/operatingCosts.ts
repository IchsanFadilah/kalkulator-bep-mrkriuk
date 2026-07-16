import { DAYS_PER_MONTH } from "./quantities";
import type {
  ManagerType,
  OperatingCostBreakdown,
  PremisesType,
  PublicOperatingCosts,
  ScenarioConfig,
} from "@/types";

/** Field OpEx di Admin (tanpa sewa) — nilai per bulan */
export const OPERATING_COST_FIELDS: readonly {
  key: keyof OperatingCostBreakdown;
  label: string;
  description: string;
}[] = [
  { key: "listrik", label: "Listrik", description: "Biaya listrik bulanan" },
  { key: "air", label: "Air", description: "Biaya air bulanan" },
  {
    key: "lainnya",
    label: "Lainnya",
    description: "Biaya operasional lain bulanan",
  },
] as const;

/** Field OpEx di Public (termasuk sewa) — nilai per bulan */
export const PUBLIC_OPERATING_COST_FIELDS: readonly {
  key: keyof PublicOperatingCosts;
  label: string;
  description: string;
}[] = [
  {
    key: "sewa",
    label: "Sewa Tempat",
    description: "Sewa tempat / lapak bulanan",
  },
  { key: "listrik", label: "Listrik", description: "Biaya listrik bulanan" },
  { key: "air", label: "Air", description: "Biaya air bulanan" },
  {
    key: "lainnya",
    label: "Lainnya",
    description: "Biaya operasional lain bulanan",
  },
] as const;

export function emptyOperatingCosts(): OperatingCostBreakdown {
  return { listrik: 0, air: 0, lainnya: 0 };
}

/** Total OpEx admin (tanpa sewa) = listrik + air + lainnya */
export function sumOperatingCosts(costs: OperatingCostBreakdown): number {
  return (
    Math.max(0, Number(costs.listrik) || 0) +
    Math.max(0, Number(costs.air) || 0) +
    Math.max(0, Number(costs.lainnya) || 0)
  );
}

export function getDailyOperatingCost(config: ScenarioConfig): number {
  return sumOperatingCosts(config.operatingCosts);
}

/** Jumlah rincian OpEx public (sewa + listrik + air + lainnya) */
export function sumPublicOperatingCosts(costs: PublicOperatingCosts): number {
  return (
    Math.max(0, Number(costs.sewa) || 0) +
    Math.max(0, Number(costs.listrik) || 0) +
    Math.max(0, Number(costs.air) || 0) +
    Math.max(0, Number(costs.lainnya) || 0)
  );
}

/**
 * Bangun OpEx public.
 * Default semua 0 — tidak lagi prefill dari Admin.
 * Jika milik sendiri → sewa = 0.
 */
export function buildPublicOperatingCosts(
  _config: ScenarioConfig,
  premisesType: PremisesType,
  rentAmount: number = 0,
): PublicOperatingCosts {
  return {
    sewa: premisesType === "rent" ? Math.max(0, rentAmount) : 0,
    listrik: 0,
    air: 0,
    lainnya: 0,
  };
}

/** OpEx public kosong (default 0) */
export function emptyPublicOperatingCosts(): PublicOperatingCosts {
  return { sewa: 0, listrik: 0, air: 0, lainnya: 0 };
}

/**
 * Total OpEx bulanan di Public (rincian saja, tanpa gaji).
 */
export function getMonthlyOperatingCost(
  publicOpEx: PublicOperatingCosts,
): number {
  return sumPublicOperatingCosts(publicOpEx);
}

/**
 * Total OpEx harian efektif untuk rumus BEP:
 * (sewa + listrik + air + lainnya + gaji karyawan*) / 30
 *
 * Semua input OpEx & gaji = per bulan.
 * *gaji hanya jika Pengelola = Karyawan.
 */
export function getEffectiveDailyOperatingCost(
  publicOpEx: PublicOperatingCosts,
  managerType: ManagerType = "self",
  /** Gaji karyawan per bulan */
  laborAmount: number = 0,
): number {
  const monthlyBase = sumPublicOperatingCosts(publicOpEx);
  const monthlyLabor =
    managerType === "employee" ? Math.max(0, Number(laborAmount) || 0) : 0;
  return (monthlyBase + monthlyLabor) / DAYS_PER_MONTH;
}

/** Set total OpEx public dengan menyesuaikan `lainnya` */
export function applyPublicOperatingCostTotal(
  costs: PublicOperatingCosts,
  total: number,
  /** Jika false, sewa tidak ikut di "fixed" (milik sendiri) */
  includeSewa: boolean,
): PublicOperatingCosts {
  const t = Math.max(0, total);
  const fixed =
    (includeSewa ? Math.max(0, costs.sewa) : 0) +
    Math.max(0, costs.listrik) +
    Math.max(0, costs.air);
  return {
    ...costs,
    sewa: includeSewa ? costs.sewa : 0,
    lainnya: Math.max(0, t - fixed),
  };
}

/**
 * Merge breakdown; dukung migrasi:
 * - format lama dailyOperatingCost: number → lainnya
 * - format lama operatingCosts.sewa → digabung ke lainnya
 */
export function mergeOperatingCosts(
  raw: (Partial<OperatingCostBreakdown> & { sewa?: number }) | undefined,
  fallback: OperatingCostBreakdown,
  legacyTotal?: number,
): OperatingCostBreakdown {
  const base: OperatingCostBreakdown = {
    listrik: Math.max(0, Number(fallback.listrik) || 0),
    air: Math.max(0, Number(fallback.air) || 0),
    lainnya: Math.max(0, Number(fallback.lainnya) || 0),
  };

  if (raw && typeof raw === "object") {
    for (const key of ["listrik", "air", "lainnya"] as const) {
      const v = Number(raw[key]);
      if (Number.isFinite(v) && v >= 0) base[key] = v;
    }
    // Migrasi sewa lama → tambahkan ke lainnya (sekali, jika ada)
    const legacySewa = Number(raw.sewa);
    if (Number.isFinite(legacySewa) && legacySewa > 0) {
      // Hanya fold jika data raw masih punya sewa (storage lama)
      // Jangan double-fold: fallback sudah tanpa sewa
      base.lainnya = Math.max(0, base.lainnya); // keep
      // Jika raw.lainnya tidak di-set dan sewa ada, user might have old data
      // Fold sewa into lainnya only when lainnya wasn't explicitly the full picture
      // Safer: always add sewa to lainnya for migration from old shape
      if (!("lainnya" in raw) || raw.lainnya === undefined) {
        base.lainnya = Math.max(0, base.lainnya + legacySewa);
      } else {
        // keduanya ada: jumlahkan sewa ke lainnya
        base.lainnya = Math.max(0, (Number(raw.lainnya) || 0) + legacySewa);
      }
    }
    return base;
  }

  if (legacyTotal != null && Number.isFinite(legacyTotal) && legacyTotal >= 0) {
    return { listrik: 0, air: 0, lainnya: legacyTotal };
  }

  return base;
}

/**
 * Set total OpEx admin (tanpa sewa) dengan menyesuaikan `lainnya`
 * agar listrik+air+lainnya = total.
 */
export function applyOperatingCostTotal(
  costs: OperatingCostBreakdown,
  total: number,
): OperatingCostBreakdown {
  const t = Math.max(0, total);
  const fixed = Math.max(0, costs.listrik) + Math.max(0, costs.air);
  return {
    ...costs,
    lainnya: Math.max(0, t - fixed),
  };
}
