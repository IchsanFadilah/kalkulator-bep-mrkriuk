/** Format angka & mata uang id-ID */

export function formatRupiah(value: number): string {
  const n = Number.isFinite(value) ? value : 0;
  return `Rp\u00A0${Math.round(n).toLocaleString("id-ID")}`;
}

export function formatNumber(value: number, digits = 0): string {
  const n = Number.isFinite(value) ? value : 0;
  return n.toLocaleString("id-ID", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits > 0 ? Math.min(digits, 2) : 0,
  });
}

export function formatPercent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

export function formatRatio(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${(value * 100).toFixed(digits)}%`;
}

/** Format BEP dalam bulan; null = tidak tercapai */
export function formatBepMonths(months: number | null): string {
  if (months === null) return "Tidak tercapai";
  if (!Number.isFinite(months) || months <= 0) return "—";
  if (months < 1) {
    const days = Math.max(1, Math.ceil(months * 30));
    return `${days} hari`;
  }
  if (months < 12) {
    return `${months.toFixed(1)} bln`;
  }
  return `${(months / 12).toFixed(1)} thn`;
}
