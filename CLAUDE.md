# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A Shopify storefront theme for `dumbwaffle.myshopify.com`, based on Shopify's **Spotlight** theme (a Dawn-derived theme). There is no build step, bundler, package manager, or test suite — themes are made of Liquid templates, vanilla JS, and CSS that Shopify serves directly.

## Development workflow

Themes are developed and deployed with the **Shopify CLI** (not committed to this repo; install separately). There are no `npm`/lint/test commands here.

- `shopify theme dev` — local dev server with hot reload against a connected store
- `shopify theme check` — lint Liquid (Theme Check; this is the closest thing to a linter)
- `shopify theme push` / `shopify theme pull` — sync with the store
- Editing in this repo affects the theme code; merchandising/content lives in the store admin and in `config/settings_data.json`.

## Architecture

### Liquid rendering layers (how a page is assembled)
- `layout/theme.liquid` — the global HTML shell. Loads `constants.js`, `pubsub.js`, then `global.js` (all `defer`), plus `base.css`. This is where the `<head>`, header, footer, and cart drawer wiring live. `layout/password.liquid` is the storefront-password gate.
- `templates/*.json` — JSON templates declare which **sections** render on a page and their settings/order. Most templates are JSON (e.g. `product.json`, `collection.json`, `index.json`). A few are still `.liquid` (`gift_card.liquid`). Customer-facing account pages live under `templates/customers/`.
- `sections/*.liquid` — self-contained page blocks with a `{% schema %}` JSON block defining their editable settings. This is where most markup lives.
- `snippets/*.liquid` — reusable partials included via `{% render %}` (e.g. cards, price, icons).
- `config/settings_schema.json` defines global theme settings; `config/settings_data.json` holds the saved values (this is store content — be careful editing by hand).
- `locales/*.json` — translations. `*.schema.json` files are for editor/settings strings; the others are storefront strings. 51 locales — when adding user-facing text, add the key to `en.default.json` (and ideally `en.default.schema.json` for settings labels).

### JavaScript: Web Components + pub/sub (no framework)
JS is vanilla and organized around **custom elements**. Each interactive feature is a `class X extends HTMLElement` registered with `customElements.define(...)`. `assets/global.js` holds the shared/core components (`QuantityInput`, `MenuDrawer`, `ModalDialog`, `SliderComponent`, `SlideshowComponent`, `VariantSelects`, `ProductRecommendations`, etc.); feature-specific files (`cart-drawer.js`, `product-form.js`, `facets.js`, `predictive-search.js`, …) define their own. The matching custom-element tag is used directly in the Liquid markup.

Cross-component communication uses a tiny pub/sub (`assets/pubsub.js` → `subscribe`/`publish`) keyed by the event names in `assets/constants.js` (`PUB_SUB_EVENTS`: `cartUpdate`, `variantChange`, `optionValueSelectionChange`, `quantityUpdate`, `cartError`). When a variant changes or the cart updates, components publish an event rather than calling each other directly. `constants.js` also defines `ON_CHANGE_DEBOUNCE_TIMER`.

Scripts are loaded per-need: core scripts in `theme.liquid`, others injected by the section/snippet that uses them. There is no module system — files share globals and load order matters (`constants.js` and `pubsub.js` must load before consumers).

### CSS
One stylesheet per concern, all under `assets/`, loaded à la carte. Naming convention: `component-*.css` (reusable UI: card, price, slider, cart-drawer…), `section-*.css` (per-section styling), `template-*.css` (per-template). `base.css` is the global baseline loaded in the layout.

## Conventions when editing

- Match Dawn/Spotlight idioms: new interactive behavior = a new custom element + its tag in Liquid; new cross-component signaling = a `PUB_SUB_EVENTS` entry + `publish`/`subscribe`, not direct coupling.
- New section settings go in that section's `{% schema %}`; global settings go in `config/settings_schema.json`.
- User-facing strings should be `{{ 'group.key' | t }}` referencing `locales/`, not hardcoded.
- Add a new stylesheet following the `component-`/`section-`/`template-` prefix convention and load it from the section/snippet that needs it rather than globally.
