import { STORAGE_KEYS } from "./constants";
import { SEED_INVESTMENT } from "./seed";
import { getJson, setJson } from "./storage";
import type { InvestmentPackages } from "@/types";

export const DEFAULT_INVESTMENT: InvestmentPackages = {
  booth: SEED_INVESTMENT.booth,
  gerobak: SEED_INVESTMENT.gerobak,
};

export function mergeInvestment(
  raw: Partial<InvestmentPackages> | null
): InvestmentPackages {
  const booth = Number(raw?.booth);
  const gerobak = Number(raw?.gerobak);
  return {
    booth:
      Number.isFinite(booth) && booth >= 0 ? booth : DEFAULT_INVESTMENT.booth,
    gerobak:
      Number.isFinite(gerobak) && gerobak >= 0
        ? gerobak
        : DEFAULT_INVESTMENT.gerobak,
  };
}

export function loadInvestment(): InvestmentPackages {
  return mergeInvestment(
    getJson<Partial<InvestmentPackages> | null>(
      STORAGE_KEYS.investmentPackages,
      null
    )
  );
}

export function saveInvestment(packages: InvestmentPackages): boolean {
  return setJson(STORAGE_KEYS.investmentPackages, mergeInvestment(packages));
}
