"use client";

import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  DEFAULT_INVESTMENT,
  loadInvestment,
  saveInvestment,
} from "@/lib/investment";
import type { InvestmentPackages } from "@/types";

/**
 * Harga paket Booth & Gerobak (Admin → BEP di Ringkasan Public).
 */
export function useInvestmentPackages() {
  const [packages, setPackages] =
    useState<InvestmentPackages>(DEFAULT_INVESTMENT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setPackages(loadInvestment());
    setReady(true);
  }, []);

  useEffect(() => {
    const apply = (raw: InvestmentPackages) => {
      setPackages({
        booth: Math.max(0, Number(raw.booth) || 0),
        gerobak: Math.max(0, Number(raw.gerobak) || 0),
      });
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.investmentPackages) {
        apply(loadInvestment());
      }
    };

    // Tab/komponen lain: pakai detail event bila ada, hindari reload ganda di tab yang sama
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<InvestmentPackages>).detail;
      if (detail && typeof detail === "object") {
        apply(detail);
      } else {
        apply(loadInvestment());
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("bep-investment-updated", onUpdated);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("bep-investment-updated", onUpdated);
    };
  }, []);

  const save = useCallback((next: InvestmentPackages) => {
    const merged = {
      booth: Math.max(0, Number(next.booth) || 0),
      gerobak: Math.max(0, Number(next.gerobak) || 0),
    };
    const ok = saveInvestment(merged);
    if (ok) {
      setPackages(merged);
      window.dispatchEvent(
        new CustomEvent("bep-investment-updated", { detail: merged })
      );
    }
    return ok;
  }, []);

  const reset = useCallback(() => {
    return save({
      booth: DEFAULT_INVESTMENT.booth,
      gerobak: DEFAULT_INVESTMENT.gerobak,
    });
  }, [save]);

  return { packages, ready, save, reset };
}
