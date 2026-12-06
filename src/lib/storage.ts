import { palette, type ColorId } from "./palette";
export interface Quote {
  exact: string;
  prefix: string;
  suffix: string;
}
export interface Highlight {
  id: string;
  pageKey: string;
  colorId: ColorId;
  selector: Quote;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  deletionBatchId?: string | null;
}
export const undoMs = 8000;
export const recordPrefix = "glosule/";
export function recordName(page: string, id: string) {
  return recordPrefix + encodeURIComponent(page) + "/" + id;
}
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
export function isHighlight(value: unknown): value is Highlight {
  if (!isObject(value) || !isObject(value.selector)) return false;
  const { exact, prefix, suffix } = value.selector;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.pageKey === "string" &&
    value.pageKey.length > 0 &&
    typeof value.colorId === "string" &&
    Object.hasOwn(palette, value.colorId) &&
    typeof exact === "string" &&
    exact.trim().length > 0 &&
    typeof prefix === "string" &&
    typeof suffix === "string" &&
    Number.isFinite(value.createdAt) &&
    Number.isFinite(value.updatedAt) &&
    (value.deletedAt === null || Number.isFinite(value.deletedAt)) &&
    (value.deletionBatchId == null ||
      (typeof value.deletionBatchId === "string" &&
        value.deletionBatchId.length > 0))
  );
}
export function createHighlight(
  pageKey: string,
  colorId: ColorId,
  selector: Quote,
  now = Date.now(),
): Highlight {
  return {
    id: crypto.randomUUID(),
    pageKey,
    colorId,
    selector,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
}
export function archive(h: Highlight, now: number, batchId: string): Highlight {
  return h.deletedAt === null
    ? { ...h, deletedAt: now, deletionBatchId: batchId, updatedAt: now }
    : h;
}
export function expired(h: Highlight, now: number) {
  return h.deletedAt !== null && now - h.deletedAt >= undoMs;
}
export function deletionBatchId(h: Highlight): string | null {
  // Older records used their deletion timestamp as the batch identifier.
  return h.deletedAt === null
    ? null
    : (h.deletionBatchId ?? `legacy:${h.deletedAt}`);
}
export function restore(h: Highlight, batchId: string, now: number): Highlight {
  return deletionBatchId(h) === batchId && !expired(h, now)
    ? { ...h, deletedAt: null, deletionBatchId: null, updatedAt: now }
    : h;
}
