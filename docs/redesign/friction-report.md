# Journey friction report (Phase 1, Approval Gate A)

Evidence collected 10–11 Dec 2026 on skinterro.com at 390px (built-in browser) and in the theme code. "Confirmed" means I reproduced it; "Rejected" means the evidence contradicts it; "Unverified" means it needs Admin data I could not read.

## 0. Summary for the owner

The drop after add-to-cart has **four concrete, mostly theme-fixable causes**, in priority order:

1. **F1 — The most prominent "Buy now" leads to a sign-in wall.** The red, pulsing "Buy now" in the fixed bottom bar on every product page sends shoppers to `account.skinterro.com` "Sign in — enter your email and we'll send a verification code". It does not open Razorpay. This is a theme bug in `snippets/sk-quick-buy.liquid`.
2. **F2 — "Pack of 2" is a price trap.** Pack of 2 costs 2× (Rs 798 for Face Wash), while two single packs cost Rs 399 thanks to automatic B1G1. A shopper who picks the obvious "Pack of 2" pays double, or notices the mismatch and leaves.
3. **F3 — Checkout opens slowly.** After "Procced to checkout", the screen dims for **7–15 seconds** (fast desktop connection) before Razorpay's popup appears. On a mid-range phone on 4G it will be longer, at the exact moment intent is highest.
4. **F4 — The site is slow and busy on mobile.** Lighthouse mobile Performance 41–54, LCP 4.9–6.7 s, 3+ seconds of blocked main thread. Razorpay's script (960 KB) loads on every page including the homepage. Two marquees, a floating video and a pulsing button compete on the product page.

Address autofill (H1) is **not** the main problem for the cart path: Razorpay Magic Checkout already does phone-number-based address lookup. It is a problem for anyone who reaches Shopify's own checkout (F1).

## 1. Hypotheses

| # | Hypothesis | Verdict | Evidence | Fix lives in |
|---|---|---|---|---|
| H1 | No address auto-fetch at checkout causes drop-off | **Mostly rejected; partly confirmed** | Cart drawer "Checkout" opens **Razorpay Magic Checkout** (Contact → Address → Payment, +91 mobile number first), which offers address lookup by phone. But any route into **Shopify's** checkout (sticky "Buy now", accelerated buttons) is redirected to a customer-account sign-in, so those shoppers get neither autofill nor guest checkout | Theme (route every buy action through Magic, F1) + Admin (customer-account requirement, see admin checklist) |
| H2 | Cluttered UX causes the drop | **Confirmed** | See §2: two marquees, floating video over product and cart, three COD mentions, contradictory delivery copy (2–7 days vs 4–5 days estimate), wishlist + share + ask-a-question in the buy box, mislabelled "Buy now" on cards, "Procced" typo, redundant "View cart", meaningless free-shipping bar | Theme redesign |
| H3 | Surprise shipping cost or COD fee at checkout | **Unverified (likely low)** | Theme threshold says free delivery over Rs 199, so every cart shows "eligible for Free Delivery". Whether checkout actually charges shipping or a COD fee is set in Razorpay/Shopify Admin. Not checked: I stopped before entering any details | Admin / Razorpay: owner to confirm rates and COD fee |
| H4 | Forced or confusing account/login prompts | **Confirmed** | Sticky "Buy now" → `account.skinterro.com/authentication/login` ("enter your email and we'll send a verification code"). Cart page also shows "Have an account? Log in to check out faster" | Theme (F1) + Admin (Settings › Customer accounts / checkout sign-in requirement) |
| H5 | Slow mobile load from oversized media and app scripts | **Confirmed** | Lighthouse mobile Perf 41 (home) / 44 (PDP); LCP 6.7 s / 4.9 s; TBT 3.2 s / 3.5 s; 4.3–4.4 MB per page. Razorpay 960 KB + up to 1.5 s blocking on every page; Meta 274 KB; GTM 181 KB; runtime Google Fonts. Images: banner requested up to 1400px on a 390px phone (the docs' "4480px" was not observed; largest seen 1400px) | Theme (lazy-load Razorpay until intent, image sizes, fonts, JS) + owner (tag consolidation) |
| H6 | Ad landing page mismatch with B1G1 promise | **Partly confirmed** | B1G1 is real and automatic, but the PDP offers a "Pack of 2" that does **not** get B1G1 (F2), and the PDP strip says "Lower-priced product FREE" while the selector invites buying 2 at full price. Which URLs the ads link to is unknown | Theme (pack selector) + owner (ad URLs) |
| H7 | Pixel/CAPI events misfiring | **Unverified, real risk** | GA4 `begin_checkout` fires on drawer Checkout. Two Google tags (`G-JPSMMMG1HG` via AB Google Analytics app, `GT-55VRQ6Z8` via Google channel) may double-count. Because checkout happens in Razorpay, Shopify's `checkout_started`/`checkout_completed` customer events may not fire, so Meta InitiateCheckout/Purchase via the Shopify channel may be missing or come only from Razorpay. That would make "drop after add to cart" partly a measurement artefact | Owner: Meta Events Manager test events + GA4 DebugView + Razorpay integrations page |

## 2. Findings (all confirmed unless marked)

### Conversion-critical

| ID | Finding | Evidence | Planned fix |
|---|---|---|---|
| **F1** | Sticky "Buy now" leads to a sign-in wall instead of checkout | `sk-quick-buy.liquid` clicks `.shopify-payment-button__button`, which Razorpay has hidden (`magic-hide`, `display:none`) but still exists. Clicking it starts Shopify's checkout, which redirects to `account.skinterro.com` login. Reproduced 11 Dec 2026 | Remove "Buy now" from the sticky bar (one primary action: Add to cart). If a fast-buy is kept, it must trigger Razorpay's `magic-checkout-btn`. **This bug is live today; see Gate A decision 1** |
| **F2** | Pack of 2 costs double what B1G1 gives | Cart API: 2× Pack-of-1 Face Wash = Rs 399 (B1G1 −399); 1× Pack-of-2 = Rs 798 (no discount). `b1g1_single_only = true` | Owner decision: hide Pack of 2, or include it in the B1G1 discount, or reprice. Theme can hide it with a setting |
| **F3** | 7–15 s dimmed wait between "Checkout" and the Razorpay popup | Observed in browser; Razorpay assets are 960 KB | Preconnect/warm Razorpay when the cart opens; immediate button loading state with copy; ask Razorpay about load time |
| F4 | Card "BUY NOW" opens a Quick-shop popup | Locale `products.product.quick_shop = "Buy now"`; products have 2 variants so cards render the quick-shop button | Card gets one quiet "Add" (adds Pack of 1 directly) |
| F5 | "Procced to checkout" typo | `locales/en.default.json:201` | New drawer: "Checkout" |
| F6 | Free-shipping bar is meaningless | Threshold Rs 199 (`settings.freeship`) < cheapest product Rs 349; message also says "Spent" | Replace with a plain "Free delivery on every order" line, unless the owner wants a real threshold (decision) |
| F7 | Manual PREPAID5 code + "Coupon" add-on in drawer | Announcement bar and PDP strip text; `settings.coupon = true` | Collapse to a small "Have a code?" link; propose prepaid discount via Razorpay/automatic (admin checklist) |
| F8 | Floating Whatmore video covers the product image and the cart drawer at 390px | Screenshots | Hide in drawer; owner decision on keeping |
| F9 | Marketing opt-in is pre-ticked in Razorpay checkout ("Send me offers and order updates") | Screenshot | Razorpay dashboard setting (admin checklist) |

### Clarity and trust

| ID | Finding | Evidence |
|---|---|---|
| F10 | Two simultaneous marquees on PDP (header: 6 messages ×N; strip: "BUY 1 GET 1 FREE…" ×12) | `scroling-text`, `sk-prepaid-strip` |
| F11 | Contradictory delivery copy on PDP: "Estimated delivery between [dates]" (4–5 days) and "Delivery in 2–7 days" | `_product-shipping-estimate` + `_product-featured-text` |
| F12 | COD mentioned 3× on PDP, none in the cart drawer near the CTA | PDP blocks |
| F13 | Product title appears only after scrolling past the image and strip on mobile; price is far below | 390px screenshot |
| F14 | Product tabs "Hero Ingredients", "How to Use", "Caution" are template text with empty bodies; real content exists in metafields `custom.hero_ingredients`, `how_to_use`, `caution` | `templates/product.json` tabs. **Unverified whether the live tabs render empty**: to check in Phase 6 |
| F15 | Homepage testimonials are 12 quotes entered in the theme (not from Judge.me), duplicated 3× in the DOM; provenance unknown | `testimonials` section. Real reviews exist in Judge.me (28–33 per product) |
| F16 | All-caps headings everywhere ("REAL RESULTS. REAL CONFIDENCE.", banner slogans) | Home text |
| F17 | Five full-bleed product banners on home (two repeated by the loop) + full Face Wash buy box mid-page | `slideshow-2-image`, `featured-product` |
| F18 | `theme-color` is `#000` | Live meta |
| F19 | Wishlist (with count) in header **and** on every card **and** in buy box; mobile bottom toolbar duplicates header | Header, `mobile-toolbar` |
| F20 | Combo collections empty: combo products not published | `/collections/combo-products/products.json` returns 0 |

### Docs vs repo differences (per master prompt rule)

| Docs say | Repo / live says |
|---|---|
| Store `vghkz-b4.myshopify.com` | `vghbkz-b4.myshopify.com` |
| Custom theme by Satya Infotech | Avone v6.3.0 (AdornThemes), customised; footer credit only |
| Banner images requested at 4480px | Largest observed 1400px (`width=1400`) on 390px viewport. Still oversized, not 4480 |
| Duo / Trio / Ultimate Glow combos on sale | Combo collections exist but contain no published products |
| "29 reviews shown but ratings not visible" | Judge.me badge and full widget with histogram render on PDP; cards show review counts |
| Cart drawer shows an "Update" button | "Update" exists only inside `<noscript>`; not visible with JS on |
| Checkout is Shopify's hosted checkout | The main path is **Razorpay Magic Checkout**; Shopify checkout is reached only via the hidden Buy-it-now route |
