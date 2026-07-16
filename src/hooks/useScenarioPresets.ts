"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PRESETS } from "@/lib/defaults";
import { cloneConfig, mergePresets } from "@/lib/presets";
import type {
  PresetScenarioId,
  ScenarioConfig,
  ScenarioPresets,
} from "@/types";

export type ToastState = {
  message: string;
  tone: "success" | "error" | "info";
} | null;

async function fetchPresets(): Promise<ScenarioPresets> {
  const res = await fetch("/api/presets", {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Gagal memuat presets");
  const data = (await res.json()) as {
    ok?: boolean;
    presets?: ScenarioPresets;
  };
  if (!data.presets) throw new Error("Response presets kosong");
  return mergePresets(data.presets);
}

async function putPresets(presets: ScenarioPresets): Promise<ScenarioPresets> {
  const res = await fetch("/api/presets", {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ presets }),
  });
  const data = (await res.json()) as {
    ok?: boolean;
    presets?: ScenarioPresets;
    error?: string;
  };
  if (!res.ok || !data.ok || !data.presets) {
    throw new Error(data.error || "Gagal menyimpan presets");
  }
  return mergePresets(data.presets);
}

/**
 * Load/save preset skenario shared (Vercel Redis via API).
 * Semua user membaca data yang sama.
 */
export function useScenarioPresets() {
  const [presets, setPresets] = useState<ScenarioPresets>(DEFAULT_PRESETS);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);

  const showToast = useCallback(
    (message: string, tone: "success" | "error" | "info" = "success") => {
      setToast({ message, tone });
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  const reload = useCallback(async () => {
    try {
      const next = await fetchPresets();
      setPresets(next);
      return next;
    } catch {
      // fallback seed agar Public tetap jalan
      setPresets(mergePresets(DEFAULT_PRESETS));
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

  // Poll ringan + event custom (admin simpan di tab yang sama)
  useEffect(() => {
    const onUpdated = () => {
      void reload();
    };
    window.addEventListener("bep-presets-updated", onUpdated);
    const interval = window.setInterval(() => {
      void reload();
    }, 60_000);
    return () => {
      window.removeEventListener("bep-presets-updated", onUpdated);
      window.clearInterval(interval);
    };
  }, [reload]);

  const persist = useCallback(
    async (next: ScenarioPresets, successMsg: string): Promise<boolean> => {
      try {
        const saved = await putPresets(next);
        setPresets(saved);
        window.dispatchEvent(
          new CustomEvent("bep-presets-updated", { detail: saved })
        );
        showToast(successMsg, "success");
        return true;
      } catch (e) {
        const msg =
          e instanceof Error ? e.message : "Gagal menyimpan data.";
        showToast(
          msg.includes("Unauthorized")
            ? "Sesi admin berakhir. Login ulang."
            : msg,
          "error"
        );
        return false;
      }
    },
    [showToast]
  );

  const saveScenario = useCallback(
    async (id: PresetScenarioId, config: ScenarioConfig) => {
      const saved = cloneConfig({
        ...config,
        hppTambahan: {
          sausSambal: Math.max(0, Number(config.hppTambahan?.sausSambal) || 0),
          sausTomat: Math.max(0, Number(config.hppTambahan?.sausTomat) || 0),
        },
      });
      const next = { ...presets, [id]: saved };
      return persist(
        next,
        `Data skenario ${id.toUpperCase()} berhasil disimpan (shared).`
      );
    },
    [presets, persist]
  );

  const resetAll = useCallback(async () => {
    const next = mergePresets(DEFAULT_PRESETS);
    return persist(next, "Semua skenario direset ke default (shared).");
  }, [persist]);

  const resetOne = useCallback(
    async (id: PresetScenarioId) => {
      const next = { ...presets, [id]: cloneConfig(DEFAULT_PRESETS[id]) };
      return persist(
        next,
        `Skenario ${id.toUpperCase()} direset ke default (shared).`
      );
    },
    [presets, persist]
  );

  const copyFrom = useCallback(
    async (from: PresetScenarioId, to: PresetScenarioId): Promise<boolean> => {
      if (from === to) {
        showToast("Pilih skenario sumber yang berbeda.", "error");
        return false;
      }
      const source = presets[from];
      if (!source) {
        showToast("Skenario sumber tidak ditemukan.", "error");
        return false;
      }
      const copied = cloneConfig({
        ...source,
        hppTambahan: {
          sausSambal: Math.max(
            0,
            Number(source.hppTambahan?.sausSambal) || 0
          ),
          sausTomat: Math.max(0, Number(source.hppTambahan?.sausTomat) || 0),
        },
      });
      const next = { ...presets, [to]: copied };
      // Update draft UI segera lewat parent config; persist async
      setPresets(next);
      return persist(
        next,
        `Berhasil disalin: ${from.toUpperCase()} → ${to.toUpperCase()} (shared).`
      );
    },
    [presets, persist, showToast]
  );

  return {
    presets,
    ready,
    toast,
    clearToast,
    showToast,
    saveScenario,
    resetAll,
    resetOne,
    copyFrom,
    reload,
  };
}
