export { cn } from "cn";

export function toNumber(value: { toNumber(): number } | number | string | null | undefined): number {
  if (value == null) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") { const n = Number(value); return Number.isFinite(n) ? n : 0; }
  return value.toNumber();
}

export function formatETB(value: { toNumber(): number } | number | string | null | undefined, opts: { decimals?: number } = {}): string {
  const n = toNumber(value);
  return `${n.toLocaleString("en-US", { minimumFractionDigits: opts.decimals ?? 2, maximumFractionDigits: opts.decimals ?? 2 })} Br`;
}

export function formatETBCompact(value: { toNumber(): number } | number | string | null | undefined): string {
  const n = toNumber(value);
  return `${n.toLocaleString("en-US", { notation: n >= 10000 ? "compact" : "standard", maximumFractionDigits: n >= 10000 ? 1 : 2 })} Br`;
}

export function formatNumber(value: number): string { return value.toLocaleString("en-US"); }

export function formatDateTime(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
