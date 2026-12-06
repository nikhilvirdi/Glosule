import { pageKey } from "./pageKey";
const controls =
  "input, textarea, select, [contenteditable]:not([contenteditable=false]), glosule-controls";
export function isControl(el: Element | null) {
  return !!el?.closest(controls);
}
export function article(url: URL, doc: Document) {
  if (
    !doc.body?.matches(".ns-0.action-view") ||
    doc.querySelector("table.diff, #mw-diff-ntitle1") ||
    url.searchParams.has("diff") ||
    (url.searchParams.get("action") || "view") !== "view" ||
    url.searchParams.has("veaction") ||
    doc.documentElement.classList.contains("ve-activated") ||
    doc.body.matches(".ve-activated,.action-edit,.action-history")
  )
    return null;
  const root = doc.querySelector<HTMLElement>(
    "#mw-content-text .mw-parser-output",
  );
  const key = pageKey(
    url,
    doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
  );
  return key && root ? { key, root } : null;
}
export function selectedRange(root: Element, sel = document.getSelection()) {
  if (
    !sel ||
    sel.isCollapsed ||
    sel.rangeCount !== 1 ||
    isControl(document.activeElement)
  )
    return null;
  const range = sel.getRangeAt(0);
  if (
    !root.contains(range.startContainer) ||
    !root.contains(range.endContainer) ||
    !range.toString().trim()
  )
    return null;
  const parent = range.commonAncestorContainer;
  const el = parent instanceof Element ? parent : parent.parentElement;
  if (
    isControl(el) ||
    Array.from(el?.querySelectorAll(controls) ?? []).some((node) =>
      range.intersectsNode(node),
    )
  )
    return null;
  return range.cloneRange();
}
