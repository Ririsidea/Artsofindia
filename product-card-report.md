# Product card update

Applied on branch `dev` for preview theme `Artsofindia/dev`.

## Changed

- Set current product-card settings: vendor hidden, compare disabled, wishlist and quick view enabled, `quick_add_type: text`, and swatch option `Color`.
- Normalized 62 card/product-card JSON nodes and 62 media blocks across homepage, collection, search, recommendation, recently viewed, popup, lookbook, blog-sidebar, and product-template card presets.
- Set card media ratios to `square`, title clamping to two lines, and card product mappings to `{{ closest.product }}`.
- Added the native `_card-product-group-button` with wishlist/quick-view behavior and nested `_card-product-button-flex` using `quick_add: standard` and button style.
- Replaced the search card’s separate link-style quick-add block with the media overlay configuration.
- Set related-products defaults to square images and standard quick add. Related products continue to use the theme’s classic `snippets/card-product.liquid` renderer because that section does not expose the same static `card-product-flex` block; the scoped AOI CSS makes its card presentation consistent.
- Added `assets/aoi-product-card.css` and loaded it from `snippets/global-css.liquid` in both normal and noscript stylesheet paths.
- CSS covers square image fill with `object-fit: cover`, media rectangle removal, sale badge, prices, round white wishlist/quick-view backgrounds, dark desktop QUICK ADD, and grey swatch counters. The quick-add CSS is desktop-only so the native mobile round icon remains unchanged.

## Validation

- 46 edited-scope JSON files validated successfully after removing their leading comments.
- Card audit: 62 card/product-card nodes and 62 media nodes; no remaining card audit failures.
- No empty or fixed demo product mapping remains in card JSON settings.
- No `!important` was added.
- The prior `product-card-verify-report.md` was not staged.

## Single-quick-add follow-up

- The second button was coming from `_card-product-button-flex` instances placed directly under `_card-product-information` in static card presets. Those blocks render after the title/price, while the native overlay is the nested `_card-product-button-flex` inside `_card-product-group-button` under the media block. The under-information blocks were removed.
- The classic related/recently-viewed renderer in `snippets/card-product.liquid` renders its quick add under the second `.card__content` when `quick_add == 'standard'` or `quick_add == 'bulk'`. Its wrapper now has `card--block-button`, allowing the existing native single-variant form and multi-variant modal opener to be positioned as the one overlay. Its button classes now carry the theme’s `quick_add_type` modifier.
- The remaining image rectangle was not caused by the secondary `<img>` or `.media--hover-effect`; those only control opacity/transform. The relevant source was the card/media border cascade: `.card .card__inner .card__media`, `.border-style`, and the `_card-product-media-flex` `border`/`border-override` path. The AOI reset now matches the higher-specificity media selector and clears media pseudo-element borders/outlines/shadows while leaving the outer card border intact.
- Desktop overlay behavior remains hover-only. Mobile related-card quick add is visible as the theme’s round text-mode icon treatment; card-flex cards continue using the native mobile behavior.

## Git

The requested theme files are ready for the explicit commit and `git push origin dev` steps. Report Markdown files remain untracked and are intentionally excluded from staging.
