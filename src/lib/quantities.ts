import type { DailyQuantities } from "@/types";

/** 1 Pack = 10 Pcs — didefinisikan di sini agar tidak circular import */
export const PCS_PER_PACK = 10;

/** Hari per bulan (konversi OpEx bulanan ↔ harian) */
export const DAYS_PER_MONTH = 30;

/** Konversi Pack → Pcs */
export function packToPcs(pack: number): number {
  const p = Math.max(0, Number(pack) || 0);
  return p * PCS_PER_PACK;
}

/**
 * Pastikan ayamPcs selalu = ayamPack × PCS_PER_PACK.
 */
export function syncPackPcs(
  q: Partial<DailyQuantities> | null | undefined
): DailyQuantities {
  const ayamPack = Math.max(0, Number(q?.ayamPack) || 0);
  return {
    ayamPack,
    ayamPcs: packToPcs(ayamPack),
    nasi: Math.max(0, Number(q?.nasi) || 0),
    addon: Math.max(0, Number(q?.addon) || 0),
  };
}
