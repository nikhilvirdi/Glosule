import { browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";

export default defineBackground(() => {
  browser.action.onClicked.addListener(async ({ windowId }) => {
    try {
      await browser.tabs.create({
        windowId,
        url: `chrome://extensions/?id=${browser.runtime.id}`,
      });
    } catch (error) {
      console.warn("Glosule could not open its details tab.", error);
      try {
        await browser.tabs.create({ url: "chrome://extensions/" });
      } catch (fallbackError) {
        console.error(
          "Glosule could not open Chrome Extensions.",
          fallbackError,
        );
        await browser.action
          .setTitle({ title: "Open chrome://extensions to manage Glosule" })
          .catch(console.error);
      }
    }
  });
});
