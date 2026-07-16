/**
 * Nilai aman untuk controlled <input>.
 * Jangan pernah return undefined — React akan anggap uncontrolled.
 */
export function toInputValue(
  n: number | string | null | undefined
): string | number {
  if (n === "" || n == null) return "";
  const num = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(num) || num === 0) return "";
  return num;
}
