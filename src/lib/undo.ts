import { editPage, records, remove, save } from "./local";
import {
  archive,
  deletionBatchId,
  expired,
  restore,
  type Highlight,
} from "./storage";

export interface DeletionBatch {
  id: string;
  deletedAt: number;
}

export function softDelete(page: string, id?: string) {
  return editPage(page, async (items) => {
    const now = Date.now();
    const batchId = crypto.randomUUID();
    await save(
      items
        .filter(
          (h) => h.deletedAt === null && (id === undefined || h.id === id),
        )
        .map((h) => archive(h, now, batchId)),
    );
  });
}
export function undo(page: string, batchId: string) {
  return editPage(page, async (items) => {
    const now = Date.now();
    await save(
      items.flatMap((h) => {
        const restored = restore(h, batchId, now);
        return restored === h ? [] : [restored];
      }),
    );
  });
}
export function purge(page: string) {
  return editPage(page, (items) =>
    remove(items.filter((h) => expired(h, Date.now()))),
  );
}
export async function purgeExpiredPages() {
  const now = Date.now();
  const pages = new Set(
    (await records()).filter((h) => expired(h, now)).map((h) => h.pageKey),
  );
  await Promise.all(Array.from(pages, purge));
}
export function deletionBatches(items: Highlight[]): DeletionBatch[] {
  const batches = new Map<string, DeletionBatch>();
  for (const h of items) {
    const id = deletionBatchId(h);
    if (id !== null && h.deletedAt !== null)
      batches.set(id, { id, deletedAt: h.deletedAt });
  }
  return [...batches.values()].sort((a, b) => a.deletedAt - b.deletedAt);
}
