"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_INVESTMENT, mergeInvestment } from "@/lib/investment";
import type { InvestmentPackages } from "@/types";

async function fetchInvestment(): Promise<InvestmentPackages> {
  const res = await fetch("/api/investment", {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Gagal memuat investment");
  const data = (await res.json()) as {
    packages?: InvestmentPackages;
  };
  if (!data.packages) throw new Error("Response kosong");
  return mergeInvestment(data.packages);
}

async function putInvestment(
  packages: InvestmentPackages
): Promise<InvestmentPackages> {
  const res = await fetch("/api/investment", {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ packages }),
  });
  const data = (await res.json()) as {
    ok?: boolean;
    packages?: InvestmentPackages;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.packages) {
    throw new Error(data.error || "Gagal menyimpan");
  }
  return mergeInvestment(data.packages);
}

/**
 * Harga paket Booth & Gerobak — shared via API (Redis).
 */
export function useInvestmentPackages() {
  const [packages, setPackages] =
    useState<InvestmentPackages>(DEFAULT_INVESTMENT);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      const next = await fetchInvestment();
      setPackages(next);
      return next;
    } catch {
      setPackages(DEFAULT_INVESTMENT);
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await reload();
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  useEffect(() => {
    const onUpdated = () => {
      void reload();
    };
    window.addEventListener("bep-investment-updated", onUpdated);
    const interval = window.setInterval(() => {
      void reload();
    }, 60_000);
    return () => {
      window.removeEventListener("bep-investment-updated", onUpdated);
      window.clearInterval(interval);
    };
  }, [reload]);

  const save = useCallback(async (next: InvestmentPackages) => {
    const merged = {
      booth: Math.max(0, Number(next.booth) || 0),
      gerobak: Math.max(0, Number(next.gerobak) || 0),
    };
    try {
      const saved = await putInvestment(merged);
      setPackages(saved);
      window.dispatchEvent(
        new CustomEvent("bep-investment-updated", { detail: saved })
      );
      return true;
    } catch {
      return false;
    }
  }, []);

  const reset = useCallback(async () => {
    return save({
      booth: DEFAULT_INVESTMENT.booth,
      gerobak: DEFAULT_INVESTMENT.gerobak,
    });
  }, [save]);

  return { packages, ready, save, reset, reload };
}
