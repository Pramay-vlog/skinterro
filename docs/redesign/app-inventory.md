# Third-party app and script inventory (Phase 1)

Source: `config/settings_data.json` (app embeds), templates (app blocks), and live network/DOM on skinterro.com (10–11 Dec 2026, 390px, product page and home).

Home page transfer: about 2.5 MB over 188 requests (measured in the browser). Lighthouse mobile total byte weight: 3.0–4.4 MB per page (see `baseline/README.md`).

| # | App / script | How it is installed | Where it loads | Purpose | Performance cost (observed) | Recommendation |
|---|---|---|---|---|---|---|
| 1 | **Razorpay Magic Checkout** | Theme snippet `razorpay-magic-checkout` (layout) + shop metafields | Every page: `magic-shopify.js`, `store/vghbkz-b4.js`, `checkout.razorpay.com/v1/magic-checkout.js`, `api.razorpay.com` iframe, `lumberjack.razorpay.com` (8 beacons) | Phone-number checkout with address lookup, COD/UPI. Takes over the cart "Checkout" and the PDP Buy button | Loads checkout JS and an iframe on every page view, even the homepage. The modal took **7–15 s** to appear after tapping Checkout (desktop, fast connection) | **Keep** (it is the address-autofill answer to H1). Ask Razorpay whether the script can load on product/cart pages only. Theme must route every buy entry point through it (see F1) |
| 2 | **Judge.me Reviews** | App embed `judgeme_core` + app blocks `preview_badge` and `review_widget` on product templates | Every page (`loader.js`), widget on PDP | Real reviews and star badges | Moderate; widget renders on PDP | **Keep**. Reuse its blocks in the new PDP; use its data for cards and the homepage rating strip |
| 3 | Judge.me cart drawer widget | App embed | — | — | — | Disabled. Leave off |
| 4 | **Whatmore Shoppable Videos** | App embed (floating video) + app block in **footer group** (every page) + disabled block on home | Every page: `video-shopping.js`, `data.whatmore.live` | Floating shoppable video bubble | Floating bubble **covers the product image and the cart drawer at 390px**; extra JS on every page | Decision for owner: keep on home/PDP only, lazy-loaded, never over the cart drawer; or remove |
| 5 | **Meta Pixel** (`2682154938871472`) | Not in theme code. `fbevents.js` + `signals/config` load in the top frame (Facebook & Instagram channel / Customer events; confirm in Admin) | Every page | Ads attribution | 274 KB transferred on home | **Keep** and verify events. Magic Checkout bypasses Shopify checkout, so `InitiateCheckout`/`Purchase` must come from Razorpay's integration (unverified, see H7) |
| 6 | **Google tag `G-JPSMMMG1HG`** | App embed "AB Google Analytics" + inline script posting to `analytics-integration.onrender.com` | Every page | GA4 | gtag.js loaded 3× (shared) | Check for **double counting** with #7 |
| 7 | **Google tag `GT-55VRQ6Z8`** | Google & YouTube channel (Shopify) | Every page | GA4 / Ads / Merchant Center | as above | Keep one GA4 source of truth (owner decision) |
| 8 | Shopify custom pixel (LAX sandbox) | Settings > Customer events | Every page (iframe `web-pixel-sandbox-CUSTOM-…-LAX`) | Unknown, possibly the Meta or GA pixel | — | Owner to share contents (Admin) |
| 9 | Shopify platform scripts | Platform | Every page | Shop Pay sync, portable wallets, perf-kit, consent API, monorail/OTLP telemetry | Unavoidable | Leave |

## Theme-level scripts that act like apps

| Script | Notes |
|---|---|
| `sk-quick-buy` inline script | Fixed buy bar on PDP. Its "Buy now" clicks Shopify's **hidden** "Buy it now" button (Razorpay hides it), which leads to the account sign-in wall instead of Magic Checkout |
| `sk-prepaid-strip` | CSS marquee |
| Avone `animations.js` | Scroll animations (desktop only, `animefm=false`) |

## Analytics events observed (main frame)

- `dataLayer` on PDP load: `page_view`, `view_item` (GA4).
- On drawer "Checkout": GA4 `begin_checkout` fired (fetch to google-analytics.com).
- Meta: `fbq.getState()` showed 5 events queued for pixel 2682154938871472 after page view and add-to-cart. Individual Meta event names could not be read from the network panel (buffer limits). **To verify in Meta Events Manager › Test events:** ViewContent, AddToCart, InitiateCheckout, Purchase.
- Note: one test add-to-cart and two test checkout starts were generated on 11 Dec 2026 between 00:00 and 00:15 IST while tracing the journey. No details were entered and no order was placed. Test carts were cleared.
