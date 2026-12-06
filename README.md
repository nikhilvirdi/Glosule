<p align="center">
  <img src="assets/glosule-logo.png" alt="Glosule logo" width="332" />
</p>

<p align="center"><em>Mark what matters. Keep it as long as you want.</em></p>

## About Glosule

I made Glosule (pronounced GLOS-YUL) as a small Chrome extension for myself. I wanted to mark passages as I read Wikipedia and find them again when I came back. I was going to keep it to myself. "Not everything I build is meant for everyone..." Then I figured someone with the same reading habit might want it too, so I made it open source.

For now, Glosule only works on Wikipedia. I might add support for Medium, Reddit, or Quora someday. If you're curious, give it a try. Getting started should take two or three minutes.

## User Guide

Select a passage on Wikipedia to open Glosule's toolbar. It appears beside your selection with ten colors to choose from.

![A selected passage on Wikipedia with Glosule's ten-color toolbar open](screenshots/select-and-popup.png)

Pick a color to save the highlight. It'll be there when you come back in the same browser, until you delete it or remove Glosule.

![The same passage highlighted in yellow](screenshots/highlight-applied.png)

Click a highlight to reopen the toolbar. Pick a new color or click **Delete** below the swatches. If the highlight is on a link, Alt-click it to edit the highlight.

![A lavender highlight in edit mode with Delete and Clear all below the color swatches](screenshots/edit-mode.png)

Choose **Dark** under Wikipedia's **Appearance** settings. Glosule switches to darker highlight shades.

![A teal highlight and the Glosule toolbar in Wikipedia's dark theme](screenshots/dark-theme.png)

The page toolbar shows how many highlights you've saved on the current article. Click **Clear all** there to remove them from that article. The Glosule icon in Chrome opens its extension details.

If an article changes and Glosule can't find a unique match, it keeps the quote in the orphan list at the bottom of the page. Open the list to see what you saved or delete the quote.

![The expanded orphan list with its explanation, saved quote, and Delete button](screenshots/orphaned-highlight.png)

After you delete a highlight or clear the article's highlights, click **Undo** within eight seconds. You can also press **Ctrl+Z** on Windows or Linux, or **Command+Z** on Mac, while on the article.

![An Undo button in the deletion notice at the bottom of the article](screenshots/undo-toast.png)

The live screenshots use text from Wikipedia's [NP-hardness article](https://en.wikipedia.org/wiki/NP-hardness) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). They include Behnam Esfahbod's [Euler diagram](https://commons.wikimedia.org/wiki/File:P_np_np-complete_np-hard.svg) ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)). The orphan example shows a local edit to the article text.

## Data security and privacy

Glosule saves the article's title and language, your quote and its surrounding text, the highlight color, and timestamps in Chrome's local extension storage. The surrounding text helps Glosule find the quote again. Glosule sends no data to servers and uses no analytics or tracking.

The `storage` permission lets Glosule save and restore your highlights. Access to `https://*.wikipedia.org/*` lets it read your selection and show your highlights on Wikipedia. See the full [privacy policy](PRIVACY.md).

## Installation

Glosule requires Chrome 123 or later on a desktop operating system that supports Chrome extensions.

I'm holding off on the Chrome Web Store for now. I'm still a student, and I'm in no rush to pay the [one-time $5 developer registration fee](https://developer.chrome.com/docs/webstore/register/).

If you want to try Glosule, grab the ZIP and follow the steps below.

1. Download the Glosule extension ZIP from [GitHub Releases](https://github.com/nikhilvirdi/glosule/releases) and unzip it.
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the unzipped folder containing `manifest.json`.

## Known limitations (of v0.1.0)

- Glosule only works on Wikipedia articles.
- You can't add notes to highlights yet.
- Highlights stay in the browser profile where you saved them. Glosule has no sync, export, or backup.
- An edit near a highlight can sometimes make its location unclear. Glosule keeps it in the orphan list.
- Editing the same article at the same time on desktop and mobile Wikipedia can overwrite a change.

## Built with

| Component           | Technology                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Language            | ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)                                   |
| Extension framework | ![WXT](https://img.shields.io/badge/WXT-397A46) ![Manifest V3](https://img.shields.io/badge/Manifest%20V3-245AA7)               |
| Toolbar             | ![React](https://img.shields.io/badge/React-087EA4?logo=react&logoColor=white)                                                  |
| Highlights | ![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white) ![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white) |
| Quote matching      | ![Apache Annotator](https://img.shields.io/badge/Apache%20Annotator-963229)                                                     |


## Changelog

Release notes live in [CHANGELOG.md](CHANGELOG.md). Each release has its own entry.

## License

[MIT](LICENSE)
