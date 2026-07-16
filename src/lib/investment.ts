import { SEED_INVESTMENT } from "./seed";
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
