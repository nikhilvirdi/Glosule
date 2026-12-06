import { storage } from "wxt/utils/storage";
import {
  isHighlight,
  recordName,
  recordPrefix,
  type Highlight,
} from "./storage";
export async function records(page?: string): Promise<Highlight[]> {
  const all = await storage.snapshot("local");
  const prefix = page === undefined ? recordPrefix : recordName(page, "");
  const items: Highlight[] = [];
  for (const [key, value] of Object.entries(all)) {
    if (!key.startsWith(prefix) || !isHighlight(value)) continue;
    try {
      if (key === recordName(value.pageKey, value.id)) items.push(value);
    } catch {
      // A malformed page identifier can contain invalid UTF-16.
    }
  }
  return items;
}
export async function save(items: Highlight[]) {
  if (items.length)
    await storage.setItems(
      items.map((value) => ({
        key: `local:${recordName(value.pageKey, value.id)}` as const,
        value,
      })),
    );
}
export async function remove(items: Highlight[]) {
  if (items.length)
    await storage.removeItems(
      items.map((h) => `local:${recordName(h.pageKey, h.id)}` as const),
    );
}
export async function editPage<T>(
  page: string,
  edit: (items: Highlight[]) => Promise<T>,
): Promise<T> {
  return await navigator.locks.request(recordName(page, ""), async () =>
    edit(await records(page)),
  );
}
