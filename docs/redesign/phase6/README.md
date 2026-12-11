# Phase 6: product page

Screenshots: `pdp-{serum,facewash,sunscreen}-{390,1440}.jpg` (dev theme #143974432855, full page, captured at 390 and 1440).

## What changed
- New section `sections/sk-product.liquid` (+ `assets/sk-product.css`, `assets/sk-product.js`) replaces the Avone `breadcrumb`, `main` and `tabs` sections in `templates/product.json`. Those three are disabled, not deleted; the original template is in `_legacy/templates/product.json`.
- **Gallery:** swipe with dots on phones, thumbnails plus main image on desktop (sticky), product video as a real slide with a poster, full-screen lightbox (dialog, Esc closes, focus returns), share button (native share or copy link).
- **Buy box:** eyebrow (product type), title, Judge.me rating linking to the reviews, price with compare-at and % saving when one exists, a tax note only when the store prices include tax, skin type and net quantity, and key-active chips (from `custom.main_hero_ingredients`). Pack cards show the price, and the per-unit price for multi-packs. Also: the B1G1 offer note (existing copy, editable), quantity stepper, one "Add to bag" button and a trust row (existing copy).
- **Accordions** (native `details`): Benefits, How to use, Ingredients, Product details, Caution, Delivery and returns (with policy links), plus an optional Help page. All come from existing metafields and description; they replace the old tabs.
- **Sticky Add to bag bar** on phones once the main button scrolls away.
- **Complete your routine:** new `sections/sk-recommendations.liquid` using Shopify's own recommendation engine. It uses complementary products and falls back to related ones; it replaces the old Related and Recommended carousels (disabled).
- **Kept:** the Recently viewed and Judge.me review widget sections (Recently viewed is retitled to sentence case).

## Preserved
- URLs and `?variant=` deep links (the URL updates when you pick a pack).
- Structured data: `{{ product | structured_data }}`, the same output as before (ProductGroup + Product).
- Add to bag still goes through the theme's `product-form` / cart drawer, so Shopify customer events and Meta/GA4 pixels fire exactly as before (there are no pixel calls in the theme code).
- Express checkout buttons stay off, as in the cart drawer (D2).

## Checks
- `shopify theme check`: no offences in the touched files.
- No console errors on 3 products × 2 widths, and no horizontal overflow.
- Tested by hand: pack switch (price, URL, sticky price), quantity, Add to bag (Pack of 2 × 2 → cart drawer opens, bubble 2), thumbnails, lightbox open/close and focus return, sticky bar show/hide, recommendations lazy-load.
- Lighthouse (mobile, dev theme): Accessibility 92, SEO 85. All remaining failures are inside the Judge.me widget (contrast, a link without href, label mismatch). Our section passes.

## Follow-ups
- Content: C19–C23. Admin: D8, D9.
- Performance: third-party scripts are unchanged (Phase 9 / B2 / D6).
