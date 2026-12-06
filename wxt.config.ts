import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "wxt";
const requireFont = createRequire(import.meta.url);
const annotatorDir = resolve(
  dirname(requireFont.resolve("@apache-annotator/dom")),
  "..",
);
const fontFile = "playfair-display-latin-400-italic.woff2";
const geistFile = "geist-latin-500-normal.woff2";
const minimumChromeVersion = "123";
export default defineConfig({
  hooks: {
    "build:manifestGenerated": (_wxt, manifest) => {
      const article = manifest.content_scripts?.find((script) =>
        script.js?.includes("content-scripts/content.js"),
      );
      article?.css?.push("fonts/face.css");
    },
    "build:publicAssets": (_wxt, files) => {
      files.push(
        {
          absoluteSrc: fileURLToPath(new URL("./LICENSE", import.meta.url)),
          relativeDest: "LICENSE",
        },
        ...["LICENSE", "NOTICE"].map((name) => ({
          absoluteSrc: resolve(annotatorDir, name),
          relativeDest: "licenses/apache-annotator/" + name,
        })),
        {
          absoluteSrc: requireFont.resolve(
            "@fontsource/playfair-display/files/" + fontFile,
          ),
          relativeDest: "fonts/" + fontFile,
        },
        {
          absoluteSrc: requireFont.resolve(
            "@fontsource/playfair-display/LICENSE",
          ),
          relativeDest: "fonts/OFL.txt",
        },
        {
          absoluteSrc: requireFont.resolve(
            "@fontsource/geist/files/" + geistFile,
          ),
          relativeDest: "fonts/" + geistFile,
        },
        {
          absoluteSrc: requireFont.resolve("@fontsource/geist/LICENSE"),
          relativeDest: "fonts/geist-OFL.txt",
        },
      );
    },
  },
  // Keep native light-dark() in both document and shadow stylesheets.
  vite: () => {
    const target = "chrome" + minimumChromeVersion;
    return { build: { target, cssTarget: target } };
  },
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],
  manifest: {
    key: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA6xl7x3zoDd5BP1/kULivfgvb7i910xGXOeageeU/7ZaQH5auaHba0n7ZP+hZws1IFyyp4VU9taXRHbPPwXmIFYBF7dbL/3KxMfp8Ahta/cH47jl/6QXJmd2TXsCekYv1yAod4Kbr88elk5acp7is+GsRMU+mAPTmXdwpxiFV7Ypzu6XGhqnLc+tAnK86vJeJVRjqhjpm+Pktq3HBygOB+ZNm8dki/H4WoUvoXL3WOIM1Rg0qWLPo0ah5htYKUCFdsUFaIg68SNJNU6SubV9BziQqSp7iOVlgrHSM1JJsM/m/7z5ZK51JhEWuYWVsDqm84CUKfLHXB+1OG+8UGnXh2QIDAQAB",
    name: "Glosule",
    minimum_chrome_version: minimumChromeVersion,
    permissions: ["storage"],
    action: {
      default_title: "Manage Glosule",
      default_icon: { 16: "icon/16.png", 32: "icon/32.png" },
    },
    web_accessible_resources: [
      {
        resources: ["fonts/" + fontFile, "fonts/" + geistFile, "icon/32.png"],
        matches: ["https://*.wikipedia.org/*"],
      },
    ],
  },
});
