# Phase 4 — Homepage

New order (all sections editable in the theme editor, reorderable):
1. Hero (`sk-hero`) — one headline, one CTA, face-wash photo, trust line (COD, free delivery over the theme threshold)
2. Routine in 5 steps (`sk-routine`) — Cleanse, Tone, Treat, Moisturise, Protect; swipe row on phones, 5 columns on desktop
3. Bestsellers (`sk-products` + `snippets/sk-product-card`) — Judge.me rating, price, pack size, Add to bag
4. Ingredients that matter (`sk-ingredients`) — navy band, 6 ingredients from existing product copy
5. Bundles (`sk-bundles`) — hidden until combo products are published; savings computed from compare-at price
6. Reviews (`sk-reviews`) — aggregate computed from Judge.me metafields (4.8 / 148), existing quotes without "verified" labels
7. Closing message (`sk-editorial`) — toner lifestyle photo + Shop all products

Old sections: the 8 that were visible are still in `templates/index.json`, switched off. The 16 that were already
switched off were moved out (Shopify allows 25 sections per template); the full original file is `_legacy/templates/index.json`.
Safety badges come from the footer group (every page), so they are not repeated here. Before/after and Whatmore stay off.

## Results (mobile Lighthouse, same machine, preview link vs live)

| | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| Live homepage | 46–51 | 80 | 79 | 92 | 5.1 s | 0 |
| Phase 4 (dev theme preview) | 52–59 | 97 | 79 | 100 | 4.9–6.2 s | 0 |

Performance 85 is **not met yet**. LCP breakdown: 48% load delay, 27% render delay; Meta, GTM, Razorpay and Whatmore
take most of the main thread. Planned in Phase 9 (defer/scope third-party, trim Avone CSS) plus admin items B2 and D6.
The preview link also loads images from a second domain, which the live domain will not.
