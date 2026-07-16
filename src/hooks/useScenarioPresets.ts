"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PRESETS } from "@/lib/defaults";
import { STORAGE_KEYS } from "@/lib/constants";
import {
  cloneConfig,
  loadPresets,
  mergePresets,
  savePresets,
} from "@/lib/presets";
import type {
  PresetScenarioId,
  ScenarioConfig,
  ScenarioPresets,
} from "@/types";

export type ToastState = {
  message: string;
  tone: "success" | "error" | "info";
} | null;

/**
 * Load/save preset skenario Admin (localStorage).
 * Public calculator membaca data yang sama.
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

  useEffect(() => {
    setPresets(loadPresets());
    setReady(true);
  }, []);

  // Sync: tab lain (storage) + tab yang sama (custom event)
  useEffect(() => {
    const reload = () => setPresets(loadPresets());
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.scenarioPresets) {
        reload();
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("bep-presets-updated", reload);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("bep-presets-updated", reload);
    };
  }, []);

  /** Simpan satu skenario ke localStorage (tombol Simpan) */
  const saveScenario = useCallback(
    (id: PresetScenarioId, config: ScenarioConfig) => {
      try {
        // cloneConfig memastikan hpp + hppTambahan (saus) lengkap
        const saved = cloneConfig({
          ...config,
          hppTambahan: {
            sausSambal: Math.max(0, Number(config.hppTambahan?.sausSambal) || 0),
            sausTomat: Math.max(0, Number(config.hppTambahan?.sausTomat) || 0),
          },
        });
        const next = { ...presets, [id]: saved };
        const ok = savePresets(next);
        if (!ok) {
          showToast("Gagal menyimpan data.", "error");
          return false;
        }
        setPresets(next);
        // Broadcast ke tab yang sama (storage event hanya antar-tab)
        window.dispatchEvent(
          new CustomEvent("bep-presets-updated", { detail: next })
        );
        showToast(
          `Data skenario ${id.toUpperCase()} berhasil disimpan.`,
          "success"
        );
        return true;
      } catch {
        showToast("Gagal menyimpan data.", "error");
        return false;
      }
    },
    [presets, showToast]
  );

  const resetAll = useCallback(() => {
    const next = mergePresets(DEFAULT_PRESETS);
    savePresets(next);
    setPresets(next);
    window.dispatchEvent(
      new CustomEvent("bep-presets-updated", { detail: next })
    );
    showToast("Semua skenario direset ke default.", "success");
  }, [showToast]);

  const resetOne = useCallback(
    (id: PresetScenarioId) => {
      const next = { ...presets, [id]: cloneConfig(DEFAULT_PRESETS[id]) };
      savePresets(next);
      setPresets(next);
      window.dispatchEvent(
        new CustomEvent("bep-presets-updated", { detail: next })
      );
      showToast(`Skenario ${id.toUpperCase()} direset ke default.`, "success");
    },
    [presets, showToast]
  );

  /** Salin seluruh config skenario `from` → `to` (persist + state) */
  const copyFrom = useCallback(
    (from: PresetScenarioId, to: PresetScenarioId): boolean => {
      if (from === to) {
        showToast("Pilih skenario sumber yang berbeda.", "error");
        return false;
      }
      const source = presets[from];
      if (!source) {
        showToast("Skenario sumber tidak ditemukan.", "error");
        return false;
      }
      try {
        const copied = cloneConfig({
          ...source,
          hppTambahan: {
            sausSambal: Math.max(
              0,
              Number(source.hppTambahan?.sausSambal) || 0
            ),
            sausTomat: Math.max(
              0,
              Number(source.hppTambahan?.sausTomat) || 0
            ),
          },
        });
        const next = { ...presets, [to]: copied };
        const ok = savePresets(next);
        if (!ok) {
          showToast("Gagal menyalin data.", "error");
          return false;
        }
        setPresets(next);
        window.dispatchEvent(
          new CustomEvent("bep-presets-updated", { detail: next })
        );
        showToast(
          `Berhasil disalin: ${from.toUpperCase()} → ${to.toUpperCase()}.`,
          "success"
        );
        return true;
      } catch {
        showToast("Gagal menyalin data.", "error");
        return false;
      }
    },
    [presets, showToast]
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
  };
}
