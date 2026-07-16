import { STORAGE_KEYS } from "./constants";
import { getJson, setJson } from "./storage";
import type {
  ManagerType,
  PremisesType,
  PublicOperatingCosts,
} from "@/types";

/** State biaya yang disimpan di Public (localStorage) */
export interface PublicCostsState {
  premisesType: PremisesType;
  managerType: ManagerType;
  /** Gaji karyawan per bulan (0 jika Sendiri) */
  laborAmount: number;
  costs: PublicOperatingCosts;
}

export const EMPTY_PUBLIC_COSTS: PublicOperatingCosts = {
  sewa: 0,
  listrik: 0,
  air: 0,
  lainnya: 0,
};

export const DEFAULT_PUBLIC_COSTS_STATE: PublicCostsState = {
  premisesType: "owned",
  managerType: "self",
  laborAmount: 0,
  costs: { ...EMPTY_PUBLIC_COSTS },
};

function normalizePremises(v: unknown): PremisesType {
  return v === "rent" ? "rent" : "owned";
}

function normalizeManager(v: unknown): ManagerType {
  return v === "employee" ? "employee" : "self";
}

function normalizeMoney(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}

export function mergePublicCosts(
  raw: Partial<PublicCostsState> | null
): PublicCostsState {
  const premisesType = normalizePremises(raw?.premisesType);
  const managerType = normalizeManager(raw?.managerType);
  const laborAmount =
    managerType === "employee" ? normalizeMoney(raw?.laborAmount) : 0;

  const c = raw?.costs;
  const costs: PublicOperatingCosts = {
    sewa: premisesType === "rent" ? normalizeMoney(c?.sewa) : 0,
    listrik: normalizeMoney(c?.listrik),
    air: normalizeMoney(c?.air),
    lainnya: normalizeMoney(c?.lainnya),
  };

  return { premisesType, managerType, laborAmount, costs };
}

export function loadPublicCosts(): PublicCostsState {
  return mergePublicCosts(
    getJson<Partial<PublicCostsState> | null>(STORAGE_KEYS.publicCosts, null)
  );
}

export function savePublicCosts(state: PublicCostsState): boolean {
  return setJson(STORAGE_KEYS.publicCosts, mergePublicCosts(state));
}

/** Bandingkan dua state biaya (untuk dirty check) */
export function publicCostsEqual(
  a: PublicCostsState,
  b: PublicCostsState
): boolean {
  return (
    a.premisesType === b.premisesType &&
    a.managerType === b.managerType &&
    a.laborAmount === b.laborAmount &&
    a.costs.sewa === b.costs.sewa &&
    a.costs.listrik === b.costs.listrik &&
    a.costs.air === b.costs.air &&
    a.costs.lainnya === b.costs.lainnya
  );
}
