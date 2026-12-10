# Theme map — Skinterro (Phase 1)

Captured 10–11 Dec 2026 from the local repo (`redesign/skinterro-2026`, tag `baseline`) and the live storefront.

## 1. Identity

| Item | Value | Evidence |
|---|---|---|
| Base theme | **Avone v6.3.0 by AdornThemes** (commercial theme, not a bespoke Satya Infotech build) | `config/settings_schema.json` theme_info; `Shopify.theme.schema_name` on live |
| Live theme | "Magic Checkout - Skinterro", id `143945924695`, role `main`, CDN path `/t/10/` | `Shopify.theme` on skinterro.com |
| Store | **`vghbkz-b4.myshopify.com`** (the docs say `vghkz-b4`, which is a typo) | `Shopify.shop`; `.shopify/dev/*.jsonl` |
| Local repo vs live | **Identical** except `assets/skinterro-redesign.css` (local only, not referenced anywhere) | `shopify theme pull` of 143945924695 + `diff -rq` |
| Earlier dev theme | id `143974432855` (from an earlier `shopify theme dev` session) | `.shopify/dev/` log |
| Architecture | Online Store 2.0: JSON templates, section groups, theme blocks (`blocks/`), vanilla web components, Section Rendering API for cart | `layout/theme.liquid`, `assets/cart.js` |
| jQuery | Loaded **only in the theme editor** (`request.design_mode`). Storefront is jQuery-free | `layout/theme.liquid` |

## 2. Size

| Folder | Files | Notes |
|---|---|---|
| templates | 32 (+7 customers) | 6 collection variants, 2 product templates, 3 FAQ pages, 2 contact, 2 about |
| sections | 109 `.liquid` + 3 groups | **51 are referenced by templates/groups; 58 are not** (some are fetched by JS: `quick-view`, `quick-shop`, `predictive-search`, `cart-icon-bubble`, `cart-live-region-text`; `custom-colors` is rendered by the layout) |
| blocks | 75 theme blocks | Includes `_product-fake-order` and `_product-fake-visitor` (fake social proof). **Neither is used; they must stay unused** (rule 6) |
| snippets | 59 | 4 orphaned (theme check) incl. `magicSidecartScript` |
| assets | 67 | See §5 |
| locales | 7 | en + ar, de, es, fr, pt-BR, pt-PT (190 missing-key errors in non-English files; store sells in English/INR only) |

## 3. What renders each template

| Page | Template | Sections in order (disabled ones omitted) |
|---|---|---|
| **Layout** | `layout/theme.liquid` | `head-css` (inline CSS vars + base.css + theme.css), `header-group`, `<main>`, `footer-group`, `custom-colors`, `overlay-group`, `svg-icons`, `site-bottom` (default.css, theme.js, cart.js, tingle, animations), **`razorpay-magic-checkout`** |
| Header group | `sections/header-group.json` | `scroling-text` (6-message marquee) → `header-menu-inline` (1,851 lines) |
| Footer group | `sections/footer-group.json` | `apps` (**Whatmore** block) → `text-with-icons` (4 safety badges) → `footer` |
| Overlay group | `sections/overlay-group.json` | `cart-drawer`, `mobile-toolbar` (Home, Menu, Search, Account, Cart) |
| **Home** | `templates/index.json` | `slideshow` (1 live slide: B1G1 banner) → `collection-list-gradient-overlay` (5 product categories) → `products-rows` (bestsellers) → `slideshow-2-image` (5 product banners) → `nested-blocks` (Face Wash benefits) → `featured-product` (Face Wash buy box) → `richtext` (before/after heading) → `testimonials` (12 quotes) |
| **Product** | `templates/product.json` | `breadcrumb` → `main-product` (blocks: title, **Judge.me badge**, meta, price, variants (Pack of 1/2), 2× featured text from metafields, accordion, additional links (share/wishlist/ask), buy buttons + dynamic checkout, COD text, shipping estimate, trust text; plus custom snippets `sk-prepaid-strip` and `sk-quick-buy`) → `product-tabs` → `related-products` → `product-recommendations` → `recently-viewed` → `apps` (**Judge.me review widget**) |
| Product (combo) | `templates/product.combo-products.json` | Same as product. **No combo product is published**, so the template is unused today |
| **Collection** | `templates/collection.json` (+ facewash/toner/serum/moisturizer/sunscreen variants) | `collection-page-banner` → `main-collection` (menu sidebar, filters, product sidebar) |
| **Cart page** | `templates/cart.json` | `breadcrumb` → `main-cart` (1,025 lines) → 2× `products-rows` → `product-recommendations` |
| **Cart drawer** | `sections/cart-drawer.liquid` + `assets/cart.js` | Title, free-shipping bar, line items, `b1g1-cart-message`, recommendations, Coupon / Gift wrap add-ons, total, "Procced to checkout", "View cart" |
| Search | `templates/search.json` | `breadcrumb` → `main-search` |
| About | `page.about.json` | breadcrumb, main-page, richtext, nested-blocks (11 columns) |
| Contact | `page.contact.json` | breadcrumb, map, contact-form |
| FAQ | `page.faq.json` (+ faq2, faq3 unused) | page-banner, `faq` (5 groups) |
| Play & Glow | `page.glow-catch.json` | `skinterro-glow-catch` (custom game) |
| Wishlist | `page.wishlist.json` | page-banner, main-wishlist, 2× products-rows |
| 404 | `404.json` | richtext, collection-list |

## 4. Custom Skinterro code (added on top of Avone)

| File | What it does | Status |
|---|---|---|
| `snippets/razorpay-magic-checkout.liquid` | Loads Razorpay Magic Checkout on every page; config from `shop.metafields.magic_checkout` | Live. Product-page button **on**, cart button **off** in config, yet the cart "Checkout" still opens Magic (verified) |
| `snippets/magicSidecartScript.liquid` | Razorpay side-cart config | **Orphaned**, not rendered |
| `snippets/sk-quick-buy.liquid` | Fixed bottom bar on PDP: "Add to cart" + pulsing red "Buy now" | Live, always visible. **Its "Buy now" lands on an account sign-in wall** (see friction report F1) |
| `snippets/sk-prepaid-strip.liquid` | Scrolling marquee strip on PDP ("BUY 1 GET 1 FREE • …") | Live |
| `snippets/b1g1-cart-message.liquid` | B1G1 nudge/confirmation in cart drawer, reads discount title "Buy 1 Get 1 Free" | Live |
| `sections/skinterro-glow-catch.liquid` | Play & Glow game page | Live (3 img-dimension errors) |
| `sections/skinterro-play-banner.liquid` | Homepage promo for the game | Disabled on home |
| `assets/skinterro-redesign.css` | Earlier, unshipped "Botanical Clinical Luxury" (sage/terracotta) redesign layer | **Not referenced**. Conflicts with the new spec; leave untouched, do not load |

## 5. CSS and JS

| Asset | Size | Loaded | Notes |
|---|---|---|---|
| `vendor.js` | 149 KB | every page, head, defer | Swiper 8.4.7 + `slide-section` component |
| `cart.js` | 53 KB | every page | cart-drawer, cart-items, product-form, variant-selects, quantity-input, cart-discount: **the core commerce logic to keep** |
| `theme.js` | 40 KB | every page | media-gallery, product-card, tabs, localization, newsletter-popup |
| `products.js`, `share.js` | 5 KB, 1 KB | product pages | sticky-cart, back-in-stock |
| `animations.js`, `tingle.min.js` | 2 KB, 7 KB | every page | reveal animations, modal lib |
| `photoswipe*`, `drift.min.js` | 86 KB, 16 KB | PDP when lightbox/zoom | |
| `base.css` + `theme.css` + `default.css` | 22 + 63 + 19 KB | every page | plus ~15 KB inline CSS vars from `head-css` |
| Fonts | — | Google Fonts at runtime | Roboto + Kanit (`settings.fonts = 2`) |

Theme-owned JS on a PDP is about 260 KB unminified, before any app script.

## 6. Settings that drive behaviour (`config/settings_data.json`)

| Setting | Value | Consequence |
|---|---|---|
| Brand blue | **`#1B93CA`** (31 uses); tints `#DEF4FF`, `#C9EBFB`, `#A8E2FF` | Source for `--color-glacier` derivation. `#1B93CA` on white is ~3.4:1, so it fails AA for body text |
| Accent red | `#CA192C` | Buy-now buttons, sticky bar |
| `theme_clr` | unset → schema default **`#000`** | `<meta name="theme-color" content="#000">` (confirmed live) |
| `freeship` | **199** (rupees, theme-side constant) | Cheapest product is Rs 349, so **every cart is already "eligible for Free Delivery"**; the progress bar is decorative |
| `free_ship_msg` | "Spent [price] more…" | Typo ("Spent" → "Spend"), never shown in practice |
| `coupon` | true | "Coupon" add-on in drawer |
| `giftwrap` | true but `gift_product` empty | Gift wrap UI hidden in practice |
| `b1g1_*` | enabled, 5 handles, single-pack only | Matches the automatic discount "Buy 1 Get 1 Free" |
| `quick_shop` locale | **"Buy now"** | Card button labelled "Buy now" actually opens the Quick-shop variant popup |
| `cart.button.checkout` locale | **"Procced to checkout"** | The typo is in `locales/en.default.json:201` |

## 7. Product data (live)

| Product | Handle | Price (Pack of 1 / 2) | Compare-at | Metafields used |
|---|---|---|---|---|
| Face Wash (Kojic Acid + Niacinamide 10% + Sicilian Blood Orange) | `skinterro-facewash-100ml-all-skin-types` | 399 / 798 | none | `custom.skin_type`, `net_quantity`, `main_hero_ingredients`, `hero_ingredients`, `how_to_use`, `caution` |
| Toner (Centella + Niacinamide 10% + Hyaluronic Acid) | `skinterro-toner-100ml-all-skin-types` | 349 / 698 | none | same |
| Serum (Peptides + Niacinamide 10% + Centella) | `skinterro-serum-30ml-all-skin-types` | 499 / 998 | none | same |
| Moisturizer (Rice Water + Niacinamide 10% + Matmarine) | `skinterromoisturizer-50ml-all-skin-types` | 395 / 790 | none | same |
| Sunscreen SPF 50 PA++++ (+ Niacinamide 10% + HA + Beet Root) | `skinterro-sunscreen-50ml-all-skin-types` | 445 / 890 | none | same |

- Collections: `all`, `facewash`, `toner`, `serum`, `moisturizer`, `sun-screen`, `combo-products`, `trio-combo-products`, `ultimate-glow-combo`. **The three combo collections return 0 products on the storefront.**
- Reviews (Judge.me, real): Face Wash 29, Toner 29, Serum 28, Moisturizer 33, Sunscreen 29. Face Wash breakdown: 24× 5★, 4× 4★, 1× 3★.
- Structured data on PDP: `BreadcrumbList`, `ProductGroup`, `Product` (valid JSON).
