# Baseline (before redesign) — 10/11 Dec 2026

## Lighthouse mobile (Lighthouse 12, simulated mid-range phone + slow 4G, headless Chrome)

| Page | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | FCP | Speed Index | Bytes |
|---|---|---|---|---|---|---|---|---|---|---|
| Home `/` | **41** | 80 | 79 | 92 | **6.7 s** | 0.009 | **3,170 ms** | 2.4 s | 4.7 s | 4,401 KB |
| Collection `/collections/all` | 51 | 93 | 75 | 100 | 5.3 s | 0 | 1,650 ms | — | — | 3,017 KB |
| PDP `/products/skinterro-facewash-100ml-all-skin-types` | **44** | 84 | 79 | 85 | 4.9 s | 0.021 | **3,540 ms** | 2.6 s | 5.3 s | 4,315 KB |
| Cart `/cart` (empty) | 54 | 93 | 75 | 92 | 6.0 s | 0.048 | 910 ms | — | — | 3,051 KB |

Targets: Perf 85+, A11y 95+, BP 95+, SEO 95+, LCP < 2.5 s, CLS < 0.1. Every page misses on Performance, LCP and TBT. CLS is already fine.

Raw reports: `lighthouse-mobile-{home,collection,pdp,cart}.json`.

### Biggest costs (Lighthouse "third-party summary")

| Origin | Home | PDP |
|---|---|---|
| razorpay.com (Magic Checkout, loaded on every page) | 958 KB, 831 ms blocking | 960 KB, **1,547 ms** blocking |
| Facebook (Meta Pixel) | 274 KB, 612 ms | 274 KB, 605 ms |
| Google Tag Manager (two tags) | 181 KB, 559 ms | 181 KB, 450 ms |
| Shopify (platform + theme) | 219 KB | 599 KB, 450 ms |
| judge.me | — | 287 KB |
| Google Fonts (Roboto + Kanit) | 81 KB | 87 KB |

Lighthouse opportunities: unused JS 268–302 KB, oversized images 152–355 KB (home), legacy JS 23–25 KB.
Failing audits: `color-contrast`, `image-alt`, `label`, `target-size` (home and PDP), `link-name` (home).

## Screenshots (`screens/`)

Full-page JPEGs from headless Chrome: home, collection, pdp at 390 / 768 / 1440; cart at 390 / 1440 (768 capture errored).
About, Contact and Search are **missing**: the headless browser was served Shopify's Cloudflare "verify you are human" page for those URLs. I did not try to get past the check. These baselines will be captured in the in-app browser at the Phase 3 review.

## Theme check

`theme-check-baseline.json`: 201 errors, 52 warnings. 190 errors are missing translations in unused locales. Real errors: `snippets/navigation.liquid` LiquidSyntaxError ×4, unclosed HTML in `sections/account.liquid` and `sections/main-addresses.liquid`, missing `swiper-bundle.min.js` in `templates/gift_card.liquid`, img without width/height ×3 in `sections/skinterro-glow-catch.liquid`, schema translation key missing in `sections/apps.liquid`.

## Not captured (needs the owner — Admin access)

The Claude in Chrome extension was not connected, so I could not read the admin. Please share or let me read:
1. Shopify Analytics funnel, last 30 days, mobile vs desktop: Sessions → Added to cart → Reached checkout → Completed.
2. Razorpay Magic Checkout dashboard funnel (Contact → Address → Payment → Order). Most checkouts now happen there, not in Shopify checkout.
3. Settings › Customer accounts (to confirm why Shopify checkout redirects to sign-in).
