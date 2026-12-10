# 03 — Implementation Plan (Skinterro Shopify Redesign)

Read `01-audit-and-hypotheses.md` and `02-design-system.md` first. This document is the execution roadmap.

## 0. Guardrails (non-negotiable)

1. **Never edit the live (published) theme.** Work in the local repo on a feature branch and push only to an *unpublished* duplicate theme (`shopify theme push --unpublished --theme "Skinterro Redesign"`) or use `shopify theme dev`.
2. **Do not change Shopify Admin settings, apps, payments, discounts or checkout** without explicit approval from the owner in chat. Prepare a written change list instead (see Phase 7).
3. **Never enter or request credentials**, API keys or payment details. Do not use the browser to log in on the user's behalf; use the session the user has already opened.
4. **Do not delete content.** Move or hide with section settings; keep old sections in `_legacy/` backups until sign-off.
5. **Preserve SEO and data**: URLs, handles, metafields, structured data (Product, Breadcrumb, Organization), meta tags, redirects, Meta Pixel and GA4 events. Verify before and after.
6. **No fabricated claims or social proof.** Reuse existing copy, existing reviews and existing images. Flag anything that needs new content as `TODO(content)` in a list.
7. **Respect Online Store 2.0 architecture**: JSON templates, sections with schema, blocks, theme-editor friendliness, translations (`locales/`). The owner must be able to edit content in the theme editor.
8. Commit small and often with clear messages; one phase per branch or PR-style commit group.

## 1. Phase 0 — Environment and safety (day 0)

Tasks
- Locate the theme folder; run `git status` (init git if missing, commit the pristine pull as `baseline`).
- Identify the base: Dawn-derived or custom (`layout/theme.liquid`, `config/settings_schema.json`, `sections/`, `snippets/`, `assets/`). Record theme name and version.
- Install and confirm Shopify CLI (`shopify version`), run `shopify theme check` for a baseline report, and save it.
- Start local preview: `shopify theme dev --store vghkz-b4.myshopify.com` (user authenticates in the terminal themselves if prompted).
- Connect Chrome DevTools via the remote debugging port the user enables. Confirm you can screenshot, read console and network, and run Lighthouse.
- Create `/docs/redesign/` and copy these four docs in.

Exit criteria: baseline commit exists, local preview renders, DevTools connected, theme-check baseline saved.

## 2. Phase 1 — Discovery and baseline (day 0 to 1)

Tasks
- Map the theme: list all templates, sections, snippets, JS files and CSS files; produce `/docs/redesign/theme-map.md` (what renders home, collection, PDP, cart drawer, header, footer).
- Inventory third-party code: every `<script>`, app embed and app block; note purpose, cost to performance, and whether it can be removed. Include Whatmore.
- Capture baselines at 390, 768, 1440 widths and Lighthouse mobile for home, a collection, a PDP, cart (save to `/docs/redesign/baseline/`).
- Trace the add-to-cart to checkout journey with network logs: cart drawer behaviour, "Buy now" behaviour, discount application, shipping threshold logic, where the "free shipping" number comes from.
- Read the Meta Pixel and GA4 event wiring; list events fired on AddToCart and InitiateCheckout.
- Draft the **Journey Friction Report** (`/docs/redesign/friction-report.md`): confirmed, rejected and unverified items from the audit, each with evidence.

**Approval gate A**: stop and show the user the theme map, app inventory, friction report and a short summary of what H1 and H2 turned out to be. Wait for a go-ahead.

## 3. Phase 2 — Design foundation (day 1 to 2)

Tasks
- Add `assets/skinterro-tokens.css` with colour, type, spacing, radius, shadow, motion tokens from the design doc (CSS custom properties; also exposed through settings so the owner can tweak the brand blue).
- Self-host Instrument Serif and Hanken Grotesk (woff2, Latin subset); add `@font-face` and preload in `theme.liquid`.
- Rewrite `config/settings_schema.json` groups: Colours, Typography, Layout, Cart, Announcement, Social, Payment icons. Keep existing setting IDs where other sections depend on them; map or migrate carefully.
- Create base utilities: container, grid, section spacing, button classes, eyebrow, link-underline, visually-hidden, focus ring, reveal-on-scroll helper (IntersectionObserver, reduced-motion safe).
- Build an internal style guide page (`templates/page.styleguide.json`, not linked in nav) showing tokens, buttons, cards, form fields.

Exit criteria: style guide page renders correctly at three widths, passes contrast checks.

## 4. Phase 3 — Global shell (day 2 to 4)

Tasks
- **Announcement bar**: replace the repeated marquee with a single clean bar (max 3 fading messages, schema-driven).
- **Header**: new minimal header; transparent over hero then solid; mega panel for Shop; predictive search overlay; slim mobile drawer menu; cart icon with count bubble. Move Policies, Wishlist, Contact, Play & Glow out of primary nav (Play & Glow stays reachable via footer or a homepage module, owner decision).
- **Footer**: restructure as per design doc; email signup form (Shopify customer form); payment icons from settings.
- **Cart drawer** (`snippets` or section): rebuild per spec: progress bar, line items, upsell slot, savings display, single Checkout CTA, accelerated checkout buttons, payment trust row. Fix the "Procced" typo by removing the Update button via live quantity updates (Cart AJAX API, debounced).
- **Search**: predictive search with product thumbnails, popular searches limited to five.

Exit criteria: global shell works on mobile and desktop, keyboard accessible, no console errors, cart operations (add, change, remove) verified through the Cart AJAX API.

## 5. Phase 4 — Homepage (day 4 to 6)

New narrative (sections are schema-driven, reorderable):
1. **Hero**: large sentence-case headline, one CTA ("Shop the routine"), strong product or lifestyle image, tiny trust line (COD available, free shipping over Rs X).
2. **The routine in 5 steps**: Cleanse, Tone, Treat, Moisturise, Protect. Horizontal scroll cards on mobile, 5-column grid on desktop; each links to the product. Replaces the old "Build your daily skincare routine" icons.
3. **Bestsellers**: 4 to 5 product cards using the new card.
4. **Science section ("Ingredients that matter")**: Niacinamide 10%, Centella, Kojic Acid, Hyaluronic Acid, Peptides etc., from existing copy only; each with a one-line benefit.
5. **Bundles**: Duo, Trio and Ultimate Glow combos presented clearly with savings shown as actual numbers (computed from compare-at prices, not invented).
6. **Before and after** (only if the existing assets are genuine; keep the original disclaimer; otherwise hide with a setting).
7. **Reviews**: aggregated rating plus a 3-card carousel of existing testimonials with verified-buyer label only if the review source supports it.
8. **Safety row** (sulphate, paraben, cruelty, gluten free) as a slim icon strip.
9. **Instagram / video (Whatmore)**: keep only if it earns its performance cost; lazy load.
10. **Final CTA + newsletter**.

Remove or consolidate the five alternating full-bleed product banners into the routine section and the bestsellers; keep the strongest 2 lifestyle images as editorial moments.

Exit criteria: homepage Lighthouse mobile Performance 85+, no layout shift on hero, all sections editable in the theme editor.

## 6. Phase 5 — Collection and search results (day 6 to 7)

- Clean title, short description, filters (price, concern, skin type if tagged; otherwise category), sort. Mobile filter as a bottom sheet.
- Product grid: 2 columns mobile, 3 to 4 desktop, using the new card; skeleton loading; pagination or "Load more".
- Combo collections show "what's inside" mini thumbnails and savings.

## 7. Phase 6 — Product detail page (day 7 to 10) — the highest-leverage template

Layout and behaviour
- Gallery: mobile swipe with dots, desktop vertical thumbnails, video as first-class slide, zoom on tap (lightbox) that is accessible.
- Buy box (sticky on desktop): eyebrow (category), concise name, rating with count (links to reviews), price (with compare-at and percent saved if applicable), one-line promise, key active chips, pack selector (existing "Pack of" option as visual cards showing per-unit price), quantity stepper, **single primary ATC**, accelerated checkout buttons below it, **pincode delivery estimate**, trust row.
- Remove from the above-the-fold area: Share block, "Ask a question", wishlist, "Buy now" duplicate. Move share to a small icon in the gallery corner and the question form to the Help accordion.
- Accordions: Benefits, How to use (simple AM/PM steps), Key ingredients, Full ingredient list, Shipping and returns, FAQs.
- "Complete the routine" cross-sell (existing products only) and combo upsell with real savings.
- Reviews section with aggregate bar chart (use the existing review app's blocks if present).
- **Sticky mobile add-to-cart bar** appearing after the main button leaves the viewport; shows name, price, ATC.
- Structured data intact; variant URLs and `?variant=` handling preserved; back-in-stock state if out of stock.

Exit criteria: ATC works for every product and variant, sticky bar does not cover content, Lighthouse mobile 85+.

## 8. Phase 7 — Cart page, checkout-adjacent UX and the address question (day 10 to 12)

Theme-side (do these)
- Cart page redesign consistent with the drawer; single clear Checkout button; accelerated checkout buttons via `{{ content_for_additional_checkout_buttons }}`.
- Pincode serviceability and delivery date estimate on PDP, cart and cart drawer (implementation options: Shiprocket or other courier pincode API through an app proxy, or a static serviceability list if the owner prefers; get the owner's choice before integrating anything paid).
- Show COD availability and any COD fee in plain language near the CTA.
- Auto-applied discounts: propose replacing the manual PREPAID5 code and the B1G1 text with automatic discounts so the cart simply shows the saving. Write the exact discount configuration for the owner to approve and apply in Admin.
- Cart attributes and notes minimised; remove gift-wrap or unused fields.

Admin and checkout-side (document, do **not** apply without approval) — write `/docs/redesign/admin-checklist.md`:
- Settings > Checkout: confirm customer account mode (guest checkout allowed, login optional), address autocomplete / address lookup enabled where available, phone number required (needed for COD confirmation), shipping address phone optional vs required, marketing opt-in unticked by default (trust).
- Accelerated checkout: confirm Shop Pay, Google Pay and other wallets availability for the store's region and gateway.
- Payments: confirm UPI intent, cards, netbanking and COD are all enabled and ordered sensibly (UPI and COD first for India); check for any COD verification app that adds friction.
- Evaluate (business decision, cost involved) India-specific checkout accelerators that offer phone-number-based address autofill and one-tap COD or UPI (for example Shiprocket Checkout, GoKwik, Razorpay Magic Checkout, Simpl). Present pros, cons, pricing and how each interacts with Shopify Checkout. Do not install.
- If the store is on Shopify Plus, evaluate Checkout Extensibility for a branded checkout and upsell blocks.
- Abandoned-checkout recovery: confirm email and WhatsApp recovery flows are on, with timing 1 hour, 24 hours, 72 hours.

## 9. Phase 8 — Supporting pages (day 12 to 13)

- About Us (brand story, science, founder or team if available), Contact (form plus WhatsApp), FAQs (accordion, grouped), Policies (readable typography), Play & Glow (keep, restyle), Wishlist (restyle), 404 and search-empty states with product suggestions, Account pages inherit tokens.
- Email and notification templates are out of scope unless the owner asks.

## 10. Phase 9 — Performance, accessibility, SEO hardening (day 13 to 14)

- Images: correct `widths` and `sizes`, remove 4480px requests, preload hero only, lazy elsewhere.
- JS: defer, remove dead code and unused libraries, ship one small ES module for interactions; no jQuery unless the theme depends on it.
- CSS: critical tokens inline or small base file; avoid unused CSS bloat from old theme sections (list removable files, delete only after sign-off).
- Third-party: lazy-load or remove approved scripts; verify Pixel and GA4 events still fire (AddToCart, InitiateCheckout, ViewContent, Purchase via Shopify's customer events).
- Accessibility pass with axe (via DevTools) and manual keyboard, screen-reader labels on drawers and carousels, reduced motion.
- SEO: titles, meta descriptions, H1 per page, canonical, JSON-LD validation, sitemap unaffected, redirects unchanged.
- Run `shopify theme check` and fix errors and warnings relevant to our files.

## 11. Phase 10 — QA, staging sign-off, launch and rollback (day 14+)

QA matrix
- Devices and widths: 360, 390, 430 (phones), 768 (tablet), 1024, 1440, 1920. Browsers: Chrome, Safari (iOS), Samsung Internet, Firefox.
- Journeys: land from an ad on PDP and on home; add to cart; change quantity; remove; apply code; reach checkout; Buy with accelerated button; search; filter; wishlist; contact form; newsletter signup; account login.
- Edge cases: out-of-stock, variant unavailable, empty cart, very long product names, slow 3G, JS disabled (core content still readable), RTL not needed.
- Analytics: verify events in Meta Events Manager test events and GA4 DebugView.

Launch
1. Owner reviews the unpublished theme preview link on their own phone.
2. Fix feedback; freeze.
3. Publish at a low-traffic time. Keep the previous theme as the rollback (one-click re-publish).
4. Monitor for 72 hours: conversion funnel, errors, Lighthouse, ad landing performance.
5. Run a 2-week comparison against the baseline funnel; plan A/B tests (PDP layout, bundle presentation, sticky bar).

## 12. Deliverables checklist

- [ ] Branch with redesigned theme, clean commits
- [ ] `/docs/redesign/theme-map.md`
- [ ] `/docs/redesign/friction-report.md`
- [ ] `/docs/redesign/baseline/` (screenshots and Lighthouse JSON)
- [ ] `/docs/redesign/admin-checklist.md` (checkout, address, payments, discounts)
- [ ] `/docs/redesign/content-todos.md` (anything needing new copy, images or approvals)
- [ ] `/docs/redesign/qa-report.md` with before and after metrics
- [ ] `/docs/redesign/launch-and-rollback.md`

## 13. Risks

| Risk | Mitigation |
|---|---|
| Checkout cannot be redesigned or auto-filled from the theme | Be explicit with the owner; deliver admin checklist and accelerator evaluation |
| App scripts break when sections are rewritten | Inventory first; retain app blocks and test each app flow |
| Pixel or analytics events lost during rewrite | Event verification step in Phase 1 and Phase 9 |
| Custom theme (Satya Infotech) has bespoke Liquid or JS that is hard to unpick | Phase 1 theme map; refactor incrementally section by section |
| Redesign lowers conversion | Keep old theme as rollback; baseline metrics; staged launch; A/B tests |
| Scope creep (new features) | Anything outside this plan goes into `content-todos.md` or a backlog list |
