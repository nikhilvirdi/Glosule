import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import { browser } from "wxt/browser";
import { createRoot } from "react-dom/client";
import { createElement } from "react";
import { ArticleNotices } from "../ui/ArticleNotices";
import { Toolbar } from "../ui/Toolbar";
import css from "../ui/controls.css?inline";
import { isControl, selectedRange } from "./selection";
import { describe } from "./anchoring";
import { createHighlight, recordName, undoMs, type Highlight } from "./storage";
import { editPage, records, save } from "./local";
import { markSelector, render, unwrap } from "./render";
import {
  deletionBatches,
  purge,
  purgeExpiredPages,
  softDelete,
  undo,
  type DeletionBatch,
} from "./undo";
import type { ColorId } from "./palette";

interface ArticleAction {
  failure: string;
  apply: () => Promise<void>;
}

async function whileActive(
  ctx: ContentScriptContext,
  task: () => Promise<void>,
) {
  if (ctx.isInvalid) return;
  try {
    await task();
  } catch (error) {
    // Chrome can disconnect storage while an operation is in flight.
    if (ctx.isValid)
      console.error("Glosule could not update the article.", error);
  }
}

export function mountArticle(
  ctx: ContentScriptContext,
  root: HTMLElement,
  key: string,
) {
  return whileActive(ctx, () => startArticle(ctx, root, key));
}

async function startArticle(
  ctx: ContentScriptContext,
  root: HTMLElement,
  key: string,
) {
  const logoUrl = browser.runtime.getURL("/icon/32.png");
  const ui = await createShadowRootUi(ctx, {
    name: "glosule-controls",
    position: "inline",
    css,
    onMount: (el) => createRoot(el),
    onRemove: (root) => root?.unmount(),
  });
  if (ctx.isInvalid) return;
  ui.mount();
  let selection: Range | null = null;
  let selected: string | null = null;
  let clicked: HTMLElement | null = null;
  let count = 0;
  let orphaned: Highlight[] = [];
  let deleted: DeletionBatch[] = [];
  let failure: ArticleAction | null = null;
  let busy = false;
  let toolbarOpen = false;
  let timer: number | undefined;
  const run = (task: () => Promise<void>) => whileActive(ctx, task);
  function latestDeletion() {
    const batch = deleted.at(-1);
    return batch && batch.deletedAt + undoMs > Date.now() ? batch : undefined;
  }
  function draw() {
    if (ctx.isInvalid) return;
    let anchor: Element | Range | null = selection;
    for (const mark of root.querySelectorAll<HTMLElement>(markSelector)) {
      const active = mark.dataset.glosuleId === selected;
      mark.toggleAttribute("data-glosule-selected", active);
      if (active && !anchor) anchor = mark;
    }
    if (
      selected &&
      clicked?.isConnected &&
      clicked.dataset.glosuleId === selected
    )
      anchor = clicked;
    if (!anchor) selected = null;
    toolbarOpen = anchor !== null;
    const batch = latestDeletion();
    ui.mounted?.render([
      anchor
        ? createElement(Toolbar, {
            key: "toolbar",
            anchor,
            busy,
            count,
            logoUrl,
            onColor: changeColor,
            onDelete: selected ? () => deleteHighlight() : undefined,
            onClear: count ? clearHighlights : undefined,
          })
        : null,
      createElement(ArticleNotices, {
        key: "notices",
        busy,
        orphaned,
        onDelete: deleteHighlight,
        onUndo: batch ? () => restoreDeletion(batch.id) : undefined,
        failure: failure?.failure,
        onRetry: () => {
          if (failure) void perform(failure);
        },
        onDismiss: () => {
          failure = null;
          draw();
        },
      }),
    ]);
  }
  async function perform(action: ArticleAction) {
    if (busy || ctx.isInvalid) return;
    busy = true;
    failure = null;
    draw();
    try {
      await action.apply();
    } catch (error) {
      if (ctx.isValid) {
        failure = action;
        console.warn(action.failure, error);
      }
    } finally {
      busy = false;
      draw();
    }
  }
  function closeToolbar() {
    if (selection) document.getSelection()?.removeAllRanges();
    selected = null;
    selection = null;
    draw();
  }
  function changeColor(color: ColorId) {
    const id = selected;
    if (id) {
      void perform({
        failure: "Could not save the highlight color.",
        apply: () =>
          editPage(key, async (items) => {
            if (ctx.isInvalid) return;
            const h = items.find((h) => h.id === id && h.deletedAt === null);
            if (h)
              await save([{ ...h, colorId: color, updatedAt: Date.now() }]);
          }),
      });
      return;
    }

    const range = selection;
    if (!range) return;
    let item: Highlight | undefined;
    void perform({
      failure: "Could not save the highlight.",
      apply: async () => {
        item ??= createHighlight(key, color, await describe(root, range));
        if (ctx.isInvalid) return;
        await save([item]);
        if (ctx.isValid && selection === range) closeToolbar();
      },
    });
  }
  function deleteHighlight(id = selected) {
    if (!id) return;
    void perform({
      failure: "Could not delete the highlight.",
      apply: () => softDelete(key, id),
    });
  }
  function clearHighlights() {
    const range = selection;
    const id = selected;
    void perform({
      failure: "Could not clear the highlights.",
      apply: async () => {
        await softDelete(key);
        if (ctx.isValid && selection === range && selected === id)
          closeToolbar();
      },
    });
  }
  function restoreDeletion(batchId: string) {
    void perform({
      failure: "Could not undo the deletion.",
      apply: () => undo(key, batchId),
    });
  }
  ctx.addEventListener(
    document,
    "click",
    (e) => {
      if (
        ctx.isInvalid ||
        e.composedPath().includes(ui.shadowHost) ||
        !document.getSelection()?.isCollapsed
      )
        return;
      const target = e.target instanceof Element ? e.target : null;
      const mark = target?.closest<HTMLElement>(markSelector);
      if (mark && root.contains(mark) && target?.closest("a[href]")) {
        if (!(e instanceof MouseEvent) || !e.altKey) return;
        e.preventDefault();
        e.stopPropagation();
      }
      // Painting oldest first places the newest matching mark innermost.
      clicked = mark && root.contains(mark) ? mark : null;
      selected = clicked?.dataset.glosuleId ?? null;
      selection = null;
      draw();
    },
    true,
  );
  ctx.addEventListener(document, "keydown", (e) => {
    if (ctx.isInvalid || e.defaultPrevented || e.isComposing) return;
    if (e.key === "Escape") {
      if (toolbarOpen) closeToolbar();
      return;
    }
    if (
      e.altKey ||
      e.shiftKey ||
      isControl(document.activeElement) ||
      e.composedPath().some((el) => el instanceof Element && isControl(el))
    )
      return;

    if (e.key === "Delete" && selected && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (!e.repeat) deleteHighlight();
    }
    if (e.key.toLowerCase() === "z" && e.ctrlKey !== e.metaKey) {
      const batch = latestDeletion();
      if (!batch) return;
      e.preventDefault();
      if (!e.repeat) restoreDeletion(batch.id);
    }
  });
  ctx.addEventListener(document, "selectionchange", () => {
    selection = selectedRange(root);
    if (selection) selected = null;
    draw();
  });
  // Serialize async quote searches. A change during a paint requests another pass.
  let pending = false,
    painting = false;
  const contentChanges = new MutationObserver(() => {
    void run(refresh);
  });
  async function refresh() {
    pending = true;
    if (painting) return;
    painting = true;
    try {
      while (pending && ctx.isValid) {
        pending = false;
        const items = await records(key);
        if (!ctx.isValid) break;
        count = items.filter((h) => h.deletedAt === null).length;
        deleted = deletionBatches(items);
        window.clearTimeout(timer);
        const oldest = deleted[0];
        if (oldest !== undefined)
          timer = window.setTimeout(
            () => {
              draw();
              void run(() => purge(key));
            },
            Math.max(0, oldest.deletedAt + undoMs - Date.now()),
          );
        contentChanges.disconnect();
        orphaned = await render(root, items, ctx.signal);
        if (ctx.isInvalid) break;
        if (count)
          contentChanges.observe(root, {
            childList: true,
            subtree: true,
            characterData: true,
          });
        draw();
      }
    } finally {
      painting = false;
    }
  }
  const changed = (changes: Record<string, unknown>, area: string) => {
    if (
      area === "local" &&
      Object.keys(changes).some((name) => name.startsWith(recordName(key, "")))
    )
      void run(refresh);
  };
  browser.storage.onChanged.addListener(changed);
  ctx.onInvalidated(() => {
    contentChanges.disconnect();
    window.clearTimeout(timer);
    unwrap(root);
    if (browser.runtime?.id) {
      browser.storage.onChanged.removeListener(changed);
    }
  });
  await run(purgeExpiredPages);
  await refresh();
}
