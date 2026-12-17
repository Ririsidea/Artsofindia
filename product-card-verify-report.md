# Product card verification report

Verification date: 2026-12-16

## Summary

The product-card work is **not complete in the current `dev` checkout**. The worktree is clean and the local `dev` branch is exactly synchronized with `origin/dev`, but the expected AOI stylesheet is absent and several card presets still use the original incomplete configuration.

## Git state

- Branch: `dev`, at `76fbc51` (`Update from Shopify for theme Artsofindia/main by Rakesh Bannagare`).
- `git status -sb`: `## dev` — no uncommitted changes before this report was written.
- `origin/dev` resolves to the same commit as `HEAD`; `git rev-list --left-right --count origin/dev...HEAD` was `0 0`.
- `git fetch origin` was run as requested. It updated only the remote `origin/main` reference; no `origin/dev` changes were fetched.
- `HEAD..origin/dev` and `origin/dev..HEAD` are both empty. Local `dev` is neither ahead nor behind.
- No identifiable product-card commit is present in the current `dev` history or on `origin/dev`; the expected product-card work is therefore not contained there.

The report file itself is the only file written by this verification request.

## Files, loading, and JSON

`assets/aoi-product-card.css` does not exist. It is not loaded by `snippets/global-css.liquid` or `layout/theme.liquid`. The existing stylesheet load is:

```liquid
<link rel="stylesheet" href="{{ 'component-card.css' | asset_url }}" media="print" onload="this.media='all'">
```

The matching noscript load also references `component-card.css`, not `aoi-product-card.css`.

All 46 checked JSON files were valid after stripping their leading `/* ... */` comment. This included `config/settings_data.json`, all `templates/**/*.json`, `sections/**/*.json`, and `blocks/**/*.json`. Invalid files: **none**.

## Current settings (`config/settings_data.json`, `current`)

| Setting | Current value | Expected | Result |
|---|---:|---:|---|
| `show_vendor` | `true` | `false` | FAIL |
| `enable_compare` | `true` | `false` | FAIL |
| `enable_wishlist` | `true` | `true` | PASS |
| `enable_quick_view` | `true` | `true` | PASS |
| `quick_add_type` | `text` | `text` | PASS |
| `swatch` | absent/blank | `Color` | FAIL |
| quick-add color settings | no current quick-add color keys found | dark button/white text | FAIL / not configured here |
| `swatch_type` | `color` | color swatches | PARTIAL |
| `variant_swatch_size` | `24` | round swatches | PARTIAL; card block/config still needs verification and alignment |
| card image ratio | no global `card image ratio` current key found | square | FAIL; card presets use `adapt` in places |

Other relevant current values include `wishlist_icon: #000000`, `wishlist_background: #ffffff`, `card_text_alignment: left`, and `card_border_thickness: 2`.

## Card-location audit

The native card render paths found are `card-product-flex` (used by featured collections, recommendations, recently viewed, popup/recently viewed and other block-driven cards), `_product-card` (collection and search grids), and `snippets/card-product.liquid` (related products).

| Location | Card file/path | Heart + eye | Quick add standard | Ratio | Product mapping | Result |
|---|---|---|---|---|---|---|
| Homepage static cards | `templates/index.json` → `card-product-flex` / `_card-product-media-flex` | FAIL: media block `blocks: {}` | FAIL: no child button | FAIL: `adapt` in target preset | FAIL: fixed demo handles present | FAIL |
| Featured collections | `sections/featured-collection*.liquid` → `card-product-flex` | FAIL in static preset | FAIL in static preset | Not consistently square | Runtime `closest.product` passed | FAIL |
| Product recommendations | `sections/product-recommendations.liquid`, `blocks/product-recommendations.liquid` → `card-product-flex` | FAIL in static preset | FAIL in static preset | Not consistently square | Runtime `closest.product` passed | FAIL |
| Recently viewed | `sections/recently-viewed-products.liquid`, `blocks/_recently_viewed_products.liquid` → `card-product-flex` | FAIL in static preset | FAIL in static preset | Not consistently square | Runtime `closest.product` passed | FAIL |
| Collection grid | `sections/main-collection-product-grid*.liquid` → `blocks/_product-card.liquid` | FAIL: preset has media/info only | FAIL | Default/preset not square | Runtime `closest.product` passed | FAIL |
| Search | `sections/main-search.liquid` → `blocks/_product-card.liquid` | PARTIAL: group child exists | PARTIAL: separate top-level button is `standard`, style `link`, not the same overlay | FAIL: media `adapt` | Runtime `closest.product` passed | FAIL |
| Related products | `sections/related-products.liquid` → `snippets/card-product.liquid` | Native group is available when settings enable it | FAIL by default: schema `quick_add` default is `none` | FAIL by default: schema `image_ratio` default is `adapt` | Runtime recommendation object | FAIL |
| Popup/recently viewed block cards | `sections/popup-group.json` / related card presets | FAIL where media `blocks` is empty | FAIL | `adapt` found | Runtime closest product where present | FAIL |

The native quick-add implementation itself is present in `snippets/card-product.liquid`: it uses a native product form for single-variant products and the theme modal opener for products requiring options. The missing/incomplete child blocks and settings prevent that native logic from being rendered consistently.

## Fixed product mappings

The requested search found these fixed demo mappings in `templates/index.json`:

- Line 4107: `product-slide-item` uses `kopou-2025-8-cut-fruit-bowl`.
- Line 4141: its `_card-product-media-flex` block uses `hamper-06-baby-craddle-basket`.

No matching `sabai-grass-slippers` mapping was found. These two mappings should be changed to `{{ closest.product }}` in a future fix.

## CSS review

There is no `assets/aoi-product-card.css` to print or review, so it cannot currently remove the reported thin inner rectangle, set product-image behavior, or provide scoped AOI overrides.

The native `assets/component-card.css` does contain the desktop hover behavior:

```css
@media screen and (min-width: 1025px) {
  .card--quickadd-type-text .card-product__group-wrapper .card--block-button {
    position: absolute;
    bottom: 0;
    opacity: var(--opacity-0);
    transform: translateY(100%);
  }
}

@media (hover: hover) and (min-width: 1025px) {
  .card-wrapper:hover .card--block-button {
    opacity: var(--opacity-100);
    transform: translateY(0);
  }
}
```

Therefore the native CSS does not permanently hide a rendered desktop quick-add button; it hides it until hover. In the failing static cards, the more direct cause is that no `_card-product-group-button` / `_card-product-button-flex` child markup is present. Search has a separate link-style button rather than the same media overlay.

The secondary image is rendered by `snippets/card-product-media.liquid` as the second image inside `.media--hover-effect`; that markup has no direct border or outline. `_card-product-media-flex.liquid` can add a border through its `border` setting and `border-override` render, so a thin rectangle can come from a media-block border configuration. No AOI override exists to suppress it. The native stylesheet also has ordinary card focus outlines and shadows, but no verified AOI rule is available because the AOI file is missing. No new `!important` rule was added by this verification.

## Exact fixes required

1. Restore/create `assets/aoi-product-card.css`, scope it to product-card classes, and load it beside `component-card.css` in `snippets/global-css.liquid`.
2. Add the native group-button and standard quick-add child blocks to every static `card-product-flex` media preset that currently has empty/missing blocks.
3. Normalize those presets to `image_ratio: "square"` and preserve runtime `{{ closest.product }}` mappings.
4. Change the two fixed demo products in `templates/index.json` to `{{ closest.product }}`.
5. Set the related-products quick-add default to `standard` and make related-product image/card settings match the common card target.
6. Normalize collection/search `_product-card` presets, including replacing search’s separate link-style button with the common native overlay configuration.
7. Set the intended current settings (`show_vendor: false`, `enable_compare: false`, and the real product swatch option key/value, expected to be `Color` after product data confirmation).

No fix was applied in this verification step.
