# Dumb Waffle theme build/verify harness

Tooling for the design-to-theme loop: render the live theme, screenshot it, and
diff it against the Figma reference set.

## One-time setup (already done)
- `@shopify/cli` installed globally (`shopify version`)
- `npm install` in this dir (playwright, pixelmatch, pngjs)
- `npx playwright install chromium`

## Start the dev server (requires login)
From the **repo root**:
```bash
shopify theme dev --store dumbwaffle.myshopify.com
```
Serves real Liquid + live catalog at http://127.0.0.1:9292. Leave it running.

## Capture screenshots of the running theme
From `tools/`:
```bash
node shoot.mjs                       # desktop 1440px -> design/iterations/latest/desktop/
node shoot.mjs --mobile              # mobile 390px   -> design/iterations/latest/mobile/
node shoot.mjs --out=../design/iterations/03/desktop   # pin to an iteration number
```
Outputs `full-page.png`, `section-NN-<id>.png` per section, and `manifest.json`.

## Diff a render against a Figma reference
```bash
node compare.mjs ../design/reference/03-hero.png ../design/iterations/latest/desktop/section-02-...png
```
Prints `{ mismatchPct, diffPixels, out }` and writes a diff PNG.

**Pixel diff is a regression guard for stable chrome (header/footer/buttons).**
Real product photos differ from Figma mockups, so for product rows the primary
judge is Claude's visual comparison, not this number.

## Reference set
`design/reference/` holds the Figma ground-truth per section:
`01-announcement, 02-header, 03-hero, 04-tshirts, 05-hoodies, 06-sweatshirts,
07-womens, 08-newsletter, 09-footer, full-page`.

Brand tokens: `design/tokens.md`.
