import { DEFAULT_PRESETS } from "./defaults";
import { DEFAULT_INVESTMENT, mergeInvestment } from "./investment";
import { mergePresets } from "./presets";
import { isKvConfigured, KV_KEYS, kvGet, kvSet } from "./kv";
import type { InvestmentPackages, ScenarioPresets } from "@/types";

/**
 * Store shared (Vercel Redis / memory fallback).
 * Dipakai API routes — bukan localStorage.
 */

export async function getSharedPresets(): Promise<ScenarioPresets> {
  const raw = await kvGet<Partial<ScenarioPresets> | null>(KV_KEYS.presets);
  if (!raw) {
    // Seed pertama kali ke store agar semua instance baca default yang sama
    const seeded = mergePresets(DEFAULT_PRESETS);
    await kvSet(KV_KEYS.presets, seeded);
    return seeded;
  }
  return mergePresets(raw);
}

export async function setSharedPresets(
  presets: ScenarioPresets
): Promise<boolean> {
  const merged = mergePresets(presets);
  return kvSet(KV_KEYS.presets, merged);
}

export async function getSharedInvestment(): Promise<InvestmentPackages> {
  const raw = await kvGet<Partial<InvestmentPackages> | null>(
    KV_KEYS.investment
  );
  if (!raw) {
    const seeded = mergeInvestment(DEFAULT_INVESTMENT);
    await kvSet(KV_KEYS.investment, seeded);
    return seeded;
  }
  return mergeInvestment(raw);
}

export async function setSharedInvestment(
  packages: InvestmentPackages
): Promise<boolean> {
  return kvSet(KV_KEYS.investment, mergeInvestment(packages));
}

export function getStoreBackend(): "redis" | "memory" {
  return isKvConfigured() ? "redis" : "memory";
}
