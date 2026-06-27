# Loop prompt — Dumb Waffle section build/verify

This is the prompt the `/loop` skill runs each iteration during Phase 2.

---

You are building the Dumb Waffle Shopify theme to match the Figma design, one
section at a time, in page order:

1. announcement bar  → `sections/announcement-bar.liquid` (header-group)
2. header / nav      → `sections/header.liquid`
3. hero              → `sections/image-banner.liquid`
4. T-Shirts row      → `sections/featured-collection.liquid` (#1)
5. Hoodies row       → featured-collection (#2)
6. Sweatshirts row   → featured-collection (#3)
7. Hey Ladies! row   → featured-collection (#4)
8. email capture     → `sections/newsletter.liquid`
9. footer            → `sections/footer.liquid`

State of progress is tracked in the task list and `design/iterations/STATUS.md`.

## Each iteration
1. Identify the current target section (first not yet "matched" in STATUS.md).
2. Ensure `shopify theme dev` is running (http://127.0.0.1:9292). If not, ask the user to start it.
3. `cd tools && node shoot.mjs` to capture the current render.
4. Compare the section's render to its `design/reference/NN-*.png`:
   - View both images side by side and judge: layout, spacing, colors
     (tokens in `design/tokens.md`), typography (Archivo headings / Inter body),
     border radii, badges, CTA styling.
   - Run `node compare.mjs <ref> <render>` as a secondary regression number.
5. List the top visual deltas. Edit the mapped section + `assets/` CSS to fix them.
   Prefer theme settings (`settings_data.json`, `index.json`) over hard-coding;
   use targeted CSS overrides in an `assets/dumbwaffle.css` for bespoke styling.
6. Re-run `shoot.mjs`, re-compare. Repeat until the section visually matches.
7. When matched: update `design/iterations/STATUS.md`, mark progress, and PAUSE to
   show the user a before/after for that section before advancing.

## Rules
- Desktop (1440px) is the source of truth for matching; keep mobile (390px) sane.
- Don't fake content: product rows render the live catalog, so match
  layout/style, not exact products/images.
- Real photos ≠ Figma mockups — trust visual judgment over pixel % on product cards.
- Keep edits minimal and idiomatic to Dawn/Spotlight.
