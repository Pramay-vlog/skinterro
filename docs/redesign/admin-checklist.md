# Admin checklist — for the owner to approve and apply

Nothing here has been changed. Each item says where, what, and why. Items will be added in Phase 7.

## A. Urgent (affects conversion today)

| # | Where | Change | Why |
|---|---|---|---|
| A1 | Settings › Customer accounts (and Checkout) | Confirm whether customers are **required** to sign in to check out. If so, switch to "optional / guest checkout allowed". | Reaching Shopify checkout redirected to a sign-in page (friction F1/H4). |
| A2 | Products › each of the 5 products › "Pack of 2" variant | Decide: (a) hide the variant, (b) add it to the "Buy 1 Get 1 Free" automatic discount, or (c) reprice it (e.g. compare-at 798, price 399) | Pack of 2 costs Rs 798; two Pack-of-1 cost Rs 399 with B1G1 (F2). |
| A3 | Settings › Shipping and delivery | Confirm the real free-shipping rule and any COD fee, so the theme can show the true numbers | Theme threshold is Rs 199, below every product price (F6, H3). |

## B. Razorpay Magic Checkout (Razorpay dashboard)

| # | Change | Why |
|---|---|---|
| B1 | Untick the default "Send me offers and order updates" opt-in | Pre-ticked consent hurts trust (F9) |
| B2 | Ask Razorpay support: can `magic-shopify.js` load only on product and cart pages, and can checkout be preloaded when the cart opens? | 960 KB and up to 1.5 s main-thread blocking on every page; 7–15 s wait after tapping Checkout (F3) |
| B3 | Check Integrations: Meta Pixel / CAPI and GA4 events for InitiateCheckout, AddPaymentInfo, Purchase | Checkout runs in Razorpay, so Shopify's checkout events may not fire (H7) |
| B4 | Prepaid offer: configure the 5% prepaid discount inside Magic Checkout's payment step (if supported) instead of the manual PREPAID5 code | Removes code-typing (F7) |

## C. Analytics

| # | Change | Why |
|---|---|---|
| C1 | Keep one GA4 source: either the Google & YouTube channel (`GT-55VRQ6Z8`) or the AB Google Analytics app (`G-JPSMMMG1HG`) | Possible double counting (H7) |
| C2 | Meta Events Manager › Test events: run one add-to-cart and checkout start on your phone and confirm ViewContent, AddToCart, InitiateCheckout | Baseline for the redesign comparison |
| C3 | Settings › Customer events: share what the custom pixel does | Unknown custom pixel in LAX sandbox |

## D. Theme

| # | Change | Why |
|---|---|---|
| D1 | Online Store › Themes › Customize (live) › Theme settings › Typography and colors › Theme color: set to `#1B93CA` or the Glacier tint | `theme-color` is `#000` (F18). Safe to do now; the redesign will also set it |
| D2 | Theme editor (dev theme) › Cart drawer › "Show express checkout buttons" | Left OFF. Turn on only after A1/B-section decisions: with Razorpay Magic as the main checkout, Shop Pay / GPay buttons would bypass Magic (COD, PREPAID5) (Phase 3) |
| D3 | Settings › Shipping and delivery: confirm Rs 199 (theme setting `Free shipping threshold`) is the real free-delivery rule | The cart drawer's progress bar and "qualifies for free delivery" line use that number; if shipping is free on every order, set the threshold to 0 or turn the bar off (Phase 3) |
| D4 | Navigation › Main menu: no change needed. The new header uses its own blocks (Shop, About, FAQs); Policies, Wishlist, Contact and Play & Glow moved to the footer and menu drawer | Info only (Phase 3) |
| D5 | Customers › newsletter: footer signup uses Shopify's customer form (tag `newsletter`, marketing consent). Confirm Settings › Customer accounts / email marketing double opt-in is how you want it | Footer signup (Phase 3) |
| D6 | Apps › Whatmore: decide whether to keep the shoppable-video embed. Its homepage section stays off; the app embed still loads `video-shopping.js` on every page | Homepage Lighthouse: third-party scripts (Meta 274 KB, GTM, Razorpay 940 KB, Whatmore) are the main reason mobile Performance is ~55 instead of 85 (Phase 4) |
| D7 | Apps › Search & Discovery › Filters: add filters that help skincare shoppers, e.g. Product type (category), and metafield filters for concern or skin type if you tag products. Today only Availability and Price exist; the new collection page shows any filter you add automatically | Phase 5 collection filters |
| D8 | Apps › Search & Discovery › Product recommendations › Complementary products: pick 2–4 routine partners per product (e.g. Serum → Toner, Moisturizer, Sunscreen) | The product page's "Complete your routine" uses these; until you set them it falls back to Shopify's automatic related products (Phase 6) |
| D9 | Apps › Whatmore (see D6): its floating video bubble sits over the right edge of the product buy box on desktop and over cards on phones | Product page. If you keep the app, move the bubble to the left or turn it off on product pages in the Whatmore app settings (Phase 6) |
