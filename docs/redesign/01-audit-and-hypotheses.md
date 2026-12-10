# 01 — Audit & Hypotheses (Skinterro)

Status: baseline audit from the live storefront (https://skinterro.com, fetched 10 Dec 2026). The theme code and Chrome DevTools session are the source of truth. Claude Code must re-verify every item below before acting on it.

## 1. Business context

- Brand: Skinterro, Indian D2C skincare (Surat, Gujarat). Range: Face Wash (Rs 399), Toner (Rs 349), Serum (Rs 499), Moisturizer (Rs 395), Sunscreen SPF 50 PA++++ (Rs 445), plus Duo, Trio and Ultimate Glow combos.
- Traffic source: Meta ads (mostly mobile, India, price-sensitive, COD-heavy audience).
- Reported problem: engagement and conversion drop right after add-to-cart.
- Store: `vghkz-b4.myshopify.com` (primary domain skinterro.com). Theme built by Satya Infotech (footer credit). Third-party app footprint includes Whatmore (shoppable video).

## 2. Observed issues on the live site

### Noise and distraction
1. The announcement bar repeats six messages in a marquee, looped several times in the DOM. Messages: B1G1, COD, "Glow with confidence", "Suitable for all skin types", PREPAID5 code (not with B1G1), "Healthy skin starts with Skinterro". Too many competing offers.
2. Offer logic is confusing: "Buy 1 Get 1 Free" and "5% off prepaid with PREPAID5 (not with B1G1)". Users must understand which applies, and a code must be typed manually.
3. Product cards show "Add to wishlist", "Buy now" and "Quick View" simultaneously. Three secondary actions compete with the primary one.
4. Each product page carries a Share block (WhatsApp, email, copy link), "Ask a question", wishlist, "Pack of: 1" and quantity before the main CTA. Too many decisions.
5. The wishlist, Play & Glow page, policies dropdown inside primary navigation, popular-search chips and a mobile bottom nav all coexist. The nav carries too many items for a 5-product brand.
6. Homepage has five full-bleed alternating banners (one per product) followed by a long testimonial list, then a Face Wash benefits block. The page is long and repetitive with weak hierarchy.

### Cart and conversion friction
7. The cart drawer shows "Update" and "Procced to checkout" (typo) buttons, a "Coupon" link and a separate "View Cart" link. Multiple exits and a visible typo hurt trust.
8. Free shipping progress message ("Spent Rs. 199.00 more to get free shipping") is plain text, not a progress bar, and the threshold logic must be verified.
9. "Shipping calculated at checkout" creates a cost surprise. No pincode serviceability or delivery date before checkout.
10. Cart drawer relies on a manual coupon field; coupon-box hunting is a known drop-off trigger.
11. No visible COD explanation, COD fee, or payment trust cues near the cart CTA (UPI, cards, COD, secure checkout).
12. "Buy now" on cards bypasses the cart. If it routes to checkout without upsell or clarity it can inflate abandonment.

### Trust and content
13. Testimonials are a long vertical list of text. No star ratings, verified badge, photos or aggregate score near the CTA. "29 reviews" is shown but ratings are not visible.
14. Before/after section is present but its heading copy is clumsy ("Observe the transformation following the use of our products").
15. Safety badges (sulphate, paraben, cruelty, gluten free) sit at the bottom, far from decision points.
16. Ingredient science (Niacinamide 10%, Centella, Kojic Acid) is the strongest selling point but is buried in long product titles.

### Performance and polish
17. Banner images are requested at 4480px wide and product images at 2000px. Likely heavy on mobile data. Verify with Lighthouse.
18. `theme-color` meta is `#000`, which does not match the light-blue brand.
19. Unclear whether the title format, alt text and structured data are optimal. Verify.

## 3. User hypotheses (to validate, not assume)

| # | Hypothesis | How to validate | Where the fix lives |
|---|---|---|---|
| H1 | No address auto-fetch at checkout causes drop-off after add to cart. | Check Admin Settings > Checkout (address autocomplete, accelerated checkouts, Shop Pay). Check which payment and COD gateway is in use. Check Shopify Analytics funnel: Added to cart > Reached checkout > Contact info > Shipping > Payment. | Mostly **Shopify Admin and checkout config**, not the theme. Theme can add accelerated-checkout buttons, pincode check and a lighter cart. |
| H2 | Cluttered, non-user-friendly UX causes the drop. | Session recordings and heatmaps (Microsoft Clarity, free), mobile screenshots at 390px, tap-target audit. | Theme redesign (this project). |

Important reality check for H1: the Shopify checkout is hosted by Shopify and is not editable from theme files. A theme redesign cannot add address autofill inside checkout. What the project can do is (a) enable Shopify-native options in Admin, (b) route buyers to accelerated checkout buttons, and (c) reduce friction before checkout. If the store is not on Shopify Plus, deeper checkout customization is limited.

Additional hypotheses to test:
- H3: Surprise shipping cost or COD fee at checkout.
- H4: Forced or confusing account and login prompts.
- H5: Slow mobile load because of oversized media and app scripts.
- H6: Meta ad landing page (product page vs homepage) mismatch with the ad promise (B1G1).
- H7: Pixel and CAPI events (AddToCart, InitiateCheckout) may be misfiring, which also distorts what "engagement drop" looks like.

## 4. Baseline metrics to capture before changing anything

- Shopify Analytics funnel: sessions, add-to-cart rate, reached checkout rate, completion rate, split by mobile and desktop.
- Lighthouse mobile (home, a collection, a PDP, cart): LCP, CLS, INP, total transfer size, number of third-party requests.
- Screenshots at 390, 768, 1440 of home, collection, PDP, cart drawer, cart page, search, About, Contact.
- App and script inventory: list every app embed and script in `theme.liquid` and in Admin > Online Store > Themes > Customize > App embeds.
- Console errors and failed network requests on each template.

Store these in `/docs/redesign/baseline/` so results can be compared after launch.
