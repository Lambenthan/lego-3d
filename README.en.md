# LBricks

[简体中文](README.md) · **English** · [日本語](README.ja.md)

**Interactive 3D building guides for brick models.**

Find a LEGO® set by number, gather the pieces on the parts list, and see where each piece fits from any angle. Switch between color and line art, replay supported steps, and resume where you left off.

**[Open LBricks](https://lambenthan.github.io/lbricks/?lang=en)** · [Try Happy Plants 10349](https://lambenthan.github.io/lbricks/?model=10349-1&lang=en) · [Walkthrough video (Chinese interface)](docs/media/walkthrough.mp4?raw=1)

[![Tree House 21318 rendered in LBricks, showing the canopy, cabins, and staircase](docs/media/tree-house.webp)](https://lambenthan.github.io/lbricks/?model=21318-1&lang=en)

*Tree House 21318 · 2,952 pieces in the guide · 1,397 steps. Select the image to open the guide.*

The full catalog covers **1,451 set numbers and 1,819 community models**. Of those models, 1,364 have step-by-step guides and 455 offer a finished model and parts list. The original [Woodland Cabin](https://lambenthan.github.io/lbricks/?model=little-cabin&lang=en) is a good first build with 47 pieces and 12 steps.

## Getting started

Use the header on the catalog or in the building workspace to switch between **简体中文, English, and 日本語**. The browser remembers your language. You can switch mid-build and stay on the same step. Community set and part names may appear as supplied by LDraw.

### 1. Find a set

In the [set catalog](https://lambenthan.github.io/lbricks/?lang=en#models), enter `10349` or **Happy Plants** in the search box. Press Enter and select **Open building guide**. You can also browse by theme, release year, or part count. Each card shows the number of steps or indicates that a completed model is available to view.

![The English set catalog with filters on the left and set cards on the right](docs/media/catalog.en.jpg)

### 2. Gather the pieces

Open the model and select **Prepare parts and start**. The 3D view lays out the pieces on the current page, and the list shows each piece’s name, identifier, and required quantity. Try searching for part `3795`. Select a list entry to mark it missing or select it again to clear the mark. When you are ready, select **Start building**.

![Happy Plants in the English parts workspace with the 3D layout and searchable parts list](docs/media/parts.en.jpg)

### 3. Build step by step

- **Identify the new pieces.** Color mode fades earlier pieces and keeps new pieces in color. Line art marks new pieces in yellow. Labels in the 3D view match the list under **Parts for this step**.
- **Check where pieces fit.** Drag to rotate, and scroll or pinch to zoom. On steps with animation, use pause, slow playback, or replay. Select **View completed model** to compare, then **Back to step** to continue.
- **Move through the guide.** Use the lower-right button to advance or open **All steps** to jump to a step. The browser saves your progress and missing-part marks. Reopen the same model and select **Resume at step N**.

![Step 82 of the Happy Plants guide in English, with colored new parts and their quantities](docs/media/step.en.jpg)

<details>
<summary>Desktop shortcuts</summary>

| Key | Action while building |
| --- | --- |
| <kbd>←</kbd> / <kbd>→</kbd> | Previous / next step |
| <kbd>Space</kbd> | Next step |
| <kbd>R</kbd> | Replay the step |
| <kbd>O</kbd> | Open all steps |
| <kbd>?</kbd> | Open help |

</details>

## Run locally

Use Node.js 22.22 or later. The repository includes a prebuilt starter edition that runs without installing npm dependencies.

```sh
git clone https://github.com/Lambenthan/lbricks.git
cd lbricks
node start.mjs
```

Open [127.0.0.1:4174](http://127.0.0.1:4174/?lang=en). The starter edition includes five sets, among them Tree House and Happy Plants, plus the original cabin. Select **Installed sets only** in the catalog to see them. For the full library, download [library.brk from models-v1](https://github.com/Lambenthan/lbricks/releases/download/models-v1/library.brk), put it in `release/`, and restart the server.

## Build and deployment

**Next.js** builds the static site. **Three.js** renders the models in the browser. The app loads community models on demand and saves building progress in the browser. [Build, verify packs, and publish to GitHub Pages (Chinese)](docs/build-and-publish.md)

## Sources and license

LBricks is an independent educational project based on Bygga and community data from LDraw. It is unaffiliated with the LEGO Group. The building steps come from the community and have not been certified through physical assembly. The app code uses the [MIT license](LICENSE), CAD models and parts retain their source licenses, and derived connection, motion, and assembly-view data uses [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

The screenshots and video were captured in this app. The models featured here are [LDraw Tree House 21318](https://library.ldraw.org/omr/sets/1286) and [LDraw Happy Plants 10349](https://library.ldraw.org/omr/sets/4513). See the [model and part credits](https://lambenthan.github.io/lbricks/ldraw/ATTRIBUTION.html) and [NOTICE](NOTICE) for the versions, contributors, and licenses used by this project.
