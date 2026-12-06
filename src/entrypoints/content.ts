import { defineContentScript } from "wxt/utils/define-content-script";
import { ContentScriptContext } from "wxt/utils/content-script-context";
import { article } from "../lib/selection";
import { mountArticle } from "../lib/article";
import "../lib/marks.css";
export default defineContentScript({
  matches: ["https://*.wikipedia.org/*"],
  runAt: "document_idle",
  main(ctx) {
    let active: {
      key: string;
      root: HTMLElement;
      scope: ContentScriptContext;
    } | null = null;
    const reconcile = () => {
      if (ctx.isInvalid) return;
      const page = article(new URL(location.href), document);
      if (active && page?.root === active.root && page.key === active.key)
        return;
      active?.scope.abort();
      active = null;
      if (page) {
        const scope = new ContentScriptContext("glosule-article");
        active = { ...page, scope };
        void mountArticle(scope, page.root, page.key);
      }
    };
    const observer = new MutationObserver((changes) => {
      if (
        !active?.root.isConnected ||
        changes.some(
          ({ type, target }) =>
            type === "attributes" &&
            (target === document.body ||
              target === document.documentElement ||
              target === active?.root),
        )
      )
        reconcile();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });
    ctx.addEventListener(window, "wxt:locationchange", reconcile);
    ctx.onInvalidated(() => {
      observer.disconnect();
      active?.scope.abort();
    });
    reconcile();
  },
});
