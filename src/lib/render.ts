import { highlightText } from "@apache-annotator/dom";
import { match } from "./anchoring";
import { palette } from "./palette";
import type { Highlight } from "./storage";
export const markSelector = "mark.glosule-mark[data-glosule-id]";
export function unwrap(root: Element) {
  for (const mark of root.querySelectorAll(markSelector))
    mark.replaceWith(...mark.childNodes);
  root.normalize();
}
export async function render(
  root: Element,
  items: Highlight[],
  signal?: AbortSignal,
) {
  const orphaned: Highlight[] = [];
  unwrap(root);
  for (const h of items
    .filter((h) => h.deletedAt === null)
    .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))) {
    const range = await match(root, h.selector);
    if (signal?.aborted) break;
    if (!range) {
      orphaned.push(h);
      continue;
    }
    const color = palette[h.colorId];
    highlightText(range, "mark", {
      class: "glosule-mark",
      "data-glosule-id": h.id,
      "data-glosule-color": h.colorId,
      style: `--glosule-light:${color.light};--glosule-dark:${color.dark}`,
    });
  }
  return orphaned;
}
