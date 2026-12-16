# Product card normalization

## Changed

- Added the native `_card-product-group-button` plus `_card-product-button-flex` (`quick_add: "standard"`) to the homepage, featured-collection, product-recommendation, recently-viewed, search, and `_product-card` presets that were editable in the theme files.
- Set the edited flex-card media ratios to `square` and corrected the homepage fixed media product mapping to `{{ closest.product }}`.
- Changed the Related products schema default from `quick_add: "none"` to `"standard"`.
- Replaced the search card's separate top-level link-style button with the same media-overlay quick-add child block.
- Recreated and loaded `assets/aoi-product-card.css` beside `component-card.css`. It is scoped to product-card classes, keeps Ella's native mobile round-icon behavior, and provides desktop hover styling.
- No `!important` declarations were used.

## Native behavior retained

- Single-variant products use the theme's native product form.
- Multi-variant products use the theme's native `QuickAddStandard` options popup.
- Wishlist and quick-view use the theme's native snippets and global settings.

## Not changed / limitation

- `sections/popup-group.json` was audited and is valid JSON, but its entire configuration is minified onto one line. It was not reformatted or changed to avoid creating a large unrelated diff. Its popup recently-viewed card remains a legacy exception and needs a targeted Shopify-editor or carefully generated one-line patch.
- Existing section layout, column, gap, and navigation settings were preserved.
- Mobile quick-add was not overridden; Ella's native round mobile icon behavior remains active.
