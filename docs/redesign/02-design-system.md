# 02 — Design System (Skinterro "Clinical Calm")

Direction: quiet, editorial, science-led luxury. Think Aesop's restraint plus Glossier's warmth plus Augustinus Bader's clinical credibility, expressed in Skinterro's Glacier blue and Navy, with Lemon and Orange as rare accents. Generous whitespace, one idea per section, large type, very few UI chrome elements.

## 1. Principles

1. One primary action per view. Everything else is quieter.
2. Let the product and ingredients be the hero; decoration is optional.
3. Mobile first. Design at 390px, then scale up. Most Meta traffic is on phones.
4. Every element earns its place. If it does not help someone choose or buy, remove or move it.
5. Honest claims. Keep existing product copy and claims; do not invent clinical results, ratings or reviews.
6. Motion is slow, soft and purposeful (opacity and translate only). Always respect `prefers-reduced-motion`.

## 2. Colour

Palette chosen by the owner: Glacier blue, Navy, White, Lemon, Orange. It works because it is cool and clinical at its core (Navy, Glacier, White) with two fruity accents that match the products (Sicilian Blood Orange in the face wash, citrus freshness). The risk is that Lemon plus Orange plus blue can look playful or cheap. The fix is strict roles and strict proportions.

### Proportions (the "don't make it ugly" rule)

- About 70% White and Mist (backgrounds, space)
- About 20% Navy (text, primary buttons, footer)
- About 8% Glacier (brand surfaces, feature panels, icons)
- About 2% Lemon and Orange combined (tiny highlights only). If a screen shows more than two small accent moments, remove one.
- Lemon and Orange never appear together in the same component, and neither is used as a large background fill (the soft Lemon tint below is the only exception).

### Tokens

Use the real brand blue hex from `config/settings_data.json` for `--color-glacier`; the values below are proposals to derive the scale from.

| Token | Role | Proposed value |
|---|---|---|
| `--color-white` | Page background, cards | `#FFFFFF` |
| `--color-mist` | Soft section background (Glacier at about 25%) | `#F1F7FB` |
| `--color-glacier` | Brand light blue: feature panels, hero tint, icons, hover borders | `#CFE6F3` |
| `--color-glacier-deep` | Illustrations, progress track, focus ring on dark | `#8FC3E0` |
| `--color-navy` | Primary text, primary button, footer, icon strokes | `#0B1F3A` |
| `--color-navy-soft` | Navy button hover, secondary headings | `#1E3A5F` |
| `--color-slate` | Secondary text | `#52627A` |
| `--color-line` | Hairlines, borders | `#E1E8EE` |
| `--color-lemon` | Highlighter behind one word, "Bestseller" badge fill | `#F7E88C` |
| `--color-lemon-soft` | Subtle tint panel (savings, bundle highlight) | `#FDF8D8` |
| `--color-orange` | One conversion accent: free-shipping progress fill, savings tag, offer badge | `#F28C38` |
| `--color-orange-deep` | Orange when used as text or a thin line on white | `#B4540F` |
| `--color-success` | In stock, confirmations | `#2F7D5B` |
| `--color-alert` | Errors | `#B3402F` |

### Role rules

- **Navy** is the workhorse: body text, headings, primary button (Navy fill, White text, hover Navy-soft), footer background, icon strokes.
- **Glacier** carries the brand: hero tint, routine and ingredient panels, announcement bar (Glacier with Navy text), product image backdrops, selected states. Never body text.
- **White** is the default canvas. Alternate White and Mist sections for rhythm. The warm off-white from the earlier draft is dropped because it clashes with cool blue.
- **Lemon** is a highlighter, not a theme colour. Allowed: a soft marker stroke behind one headline word per page, the "Bestseller" or "New" badge, the Lemon-soft tint behind a bundle savings box. Not allowed: buttons, text, stars, full sections.
- **Orange** is a signal, at most one use per view: free-shipping progress fill, a savings or offer tag ("Save Rs 99"), or the sticky ATC accent dot. Text on an Orange fill is always Navy (White on `#F28C38` fails contrast). Orange as text uses Orange-deep only.
- Optional per-product tint on cards and PDP backdrops (about 12% mix): Face Wash blood-orange, Sunscreen lemon, Toner, Serum and Moisturizer Glacier. Drop it if it feels busy in review.
- Stars and rating UI: Navy, not Lemon or Orange.
- Buttons: Primary Navy fill; secondary transparent with 1px Navy border; tertiary text link with underline. There is no orange or lemon button.
- `theme-color` meta: Glacier. Dark mode is out of scope.

### Contrast checklist (verify with DevTools, do not trust this table)

- Navy on White, Mist, Glacier, Lemon, Lemon-soft and Orange: AA or better
- Slate on White and Mist: 4.5:1 minimum
- Orange-deep on White: 4.5:1 minimum
- White on Navy and Navy-soft: AA or better
- Anything failing gets darkened or switched to Navy
- UI components and focus rings: 3:1 minimum; focus ring is a 2px Navy outline with a 2px White offset (Glacier-deep on dark surfaces)

## 3. Typography

- Display (headings, hero, big numerals): **Instrument Serif** (regular and italic). Use italics for one emphasised word per headline.
- UI and body: **Hanken Grotesk** (400, 500, 600). Clean, slightly warm, highly legible at small sizes.
- Fallback stacks: `'Iowan Old Style', Georgia, serif` and `system-ui, sans-serif`.
- Self-host as `.woff2` in `assets/`, subset to Latin, `font-display: swap`, preload the two most critical files only. Do not load from Google Fonts at runtime.
- If either font fails to license or load, fall back to Fraunces (display) and Inter (body).

Fluid type scale (use `clamp`):

| Token | Mobile to desktop |
|---|---|
| `--text-display` | 2.75rem to 5.5rem, line-height 1.02, tracking -0.02em |
| `--text-h1` | 2.25rem to 3.75rem |
| `--text-h2` | 1.75rem to 2.75rem |
| `--text-h3` | 1.25rem to 1.5rem |
| `--text-body` | 1rem (min 16px to avoid iOS zoom), line-height 1.6 |
| `--text-small` | 0.875rem |
| `--text-eyebrow` | 0.75rem uppercase, tracking 0.14em, Hanken 500 |

Rules: sentence case for headings (not ALL CAPS shouting; the current site shouts). Uppercase only for eyebrows and tiny labels. Max line length 62ch for body copy.

## 4. Spacing, layout, shape

- 8px base unit. Tokens: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
- Section vertical padding: 64px mobile, 128px desktop.
- Container: max 1320px, side gutters 20px mobile / 48px desktop. 12-column grid on desktop.
- Radius: 2px for buttons and inputs (editorial, sharp) or 999px for pills; choose one and be consistent. Cards use 0 to 4px radius and no heavy shadows.
- Shadows: almost none. Prefer 1px hairlines. One soft shadow token for drawers and sticky bars.
- Tap targets minimum 44x44px.

## 5. Components (spec level)

**Announcement bar**: single static message, optionally rotating at most 3 messages with a 6s fade (not a marquee). Height 36px. Content: "Free shipping over Rs X · Cash on delivery available". Offer mechanics live elsewhere.

**Header**: left menu (mobile) or links (desktop), centred wordmark logo, right search, account, cart with count. Transparent over hero, solid White on scroll. Primary nav: Shop (mega panel with 5 products plus combos), Routines, Science (ingredients), About. Move Policies, Wishlist, Contact and Play & Glow to the footer. Search opens an overlay with predictive search.

**Product card**: portrait 4:5 image with hover swap to second image. Below: small category eyebrow, product name (short, e.g. "Brightening Face Wash"), key actives as one line ("Kojic Acid · Niacinamide 10%"), price, rating stars and count. One quiet "Add" button (quick add) revealed on hover on desktop and always visible as a small icon-button on mobile. No "Buy now" and no visible wishlist on the card (wishlist heart as a small corner icon only if the feature is kept).

**Product page**: see plan doc. Left: gallery (swipe carousel on mobile with dots, thumbnails on desktop, video included). Right: sticky buy box with eyebrow, name, rating, price, one-line promise, key actives chips, variant or pack selector, quantity, primary ATC button, pincode delivery check, trust row (COD available, secure payment, easy returns, dermatologist-friendly only if true). Accordions: How to use, Key ingredients, Full ingredients, Shipping and returns. Mobile sticky bottom ATC bar after the main button scrolls out.

**Cart drawer**: header "Your bag (2)". Free-shipping progress bar with a plain sentence. Line items with thumbnail, name, pack, qty stepper, remove. Optional single upsell row ("Complete your routine"). Auto-applied offers displayed as line-item savings (no coupon typing; collapsed "Have a code?" link only). Subtotal, "Shipping and taxes calculated at checkout" replaced by a pincode estimator if feasible. Primary button "Checkout" plus accelerated buttons (Shop Pay, GPay or UPI if available). Payment trust icons beneath. Remove "Update", "View cart" and the typo.

**Buttons**: Primary (Navy fill), Secondary (outline), Text link with animated underline. Loading state with spinner; success state "Added" for 1.2s.

**Forms**: floating-free labels above fields, 16px text, clear inline errors, correct `autocomplete`, `inputmode` and `type` attributes everywhere (tel, email, postal-code, one-time-code).

**Footer**: Navy background (White text) or Mist, four short columns (Shop, Learn, Help, Contact), email signup, social icons, payment icons, policy links, small print. Remove the "Designed by" credit only if the business agrees.

**Badges and trust**: single consistent set of icons (outline, 1.5px stroke) for Sulphate free, Paraben free, Cruelty free, Gluten free. Show them on the PDP buy box area and compactly on the homepage, not only in the footer area.

## 6. Imagery and motion

- Photography: soft daylight, product plus texture, minimal props. Use existing assets (MD09xxxx lifestyle shots, product shots). Do not hotlink or invent new product photos; use `image_url` filters with `widths` and `sizes` for responsive output.
- Image rules: `loading="lazy"` except the first hero image (`fetchpriority="high"`), explicit width and height to prevent layout shift, requested widths at most 1600px for full-bleed, 900px for cards.
- Motion: fade and 12px rise on scroll reveal (IntersectionObserver), 300 to 500ms, cubic-bezier(.2,.7,.2,1). Hero image slow scale 1.0 to 1.04 over 12s is optional. Disable under reduced motion.
- No auto-playing sound, no carousels that auto-advance faster than 6s, no layout-shifting popups.

## 7. Content and tone

- Voice: calm, precise, a little warm. Short sentences. Benefits tied to actives.
- Headline examples (rewrite existing copy in this spirit, do not invent medical claims): "Skincare, simplified." / "Five steps. Visible calm." / "Niacinamide 10%, in every step."
- Keep regulatory-safe phrasing already used on the site ("helps", "looks", "feels").
- Replace ALL CAPS banner headlines with sentence case.

## 8. Accessibility and performance acceptance

- WCAG 2.2 AA: contrast, focus visible (2px Navy outline, 2px White offset), keyboard operable menus, drawers with focus trap and `aria-modal`, skip link, semantic landmarks, alt text, reduced motion.
- Lighthouse mobile targets: Performance 85+, Accessibility 95+, Best Practices 95+, SEO 95+. LCP under 2.5s, CLS under 0.1, INP under 200ms on a mid-range phone profile.
- Total JS from the theme under 100KB gzipped where possible; defer all non-critical scripts; audit and remove unused app scripts (with owner approval).
