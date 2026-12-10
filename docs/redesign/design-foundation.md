# Phase 2 — Design foundation ("Clinical Calm")

Status: built and verified on the dev theme (`shopify theme dev`, theme 143974432855). Nothing published.

## What shipped

| File | Purpose |
|---|---|
| `assets/skinterro-tokens.css` | All design tokens as CSS custom properties (colour, type, spacing, radius, shadow, motion, z-index). Reduced motion zeroes durations. |
| `assets/skinterro-base.css` | Base styles, type classes and components, all scoped under `.sk` so they coexist with Avone CSS until each surface is rebuilt. |
| `assets/skinterro.js` | ES module: scroll reveal (safe by construction) and `setBusy()` button loading/success states. Exposes `window.Skinterro`. |
| `snippets/sk-head.liquid` | Font preloads + `@font-face`, token/base CSS, brand-colour overrides from theme settings, JS module. Rendered from `layout/theme.liquid` before `content_for_header`. |
| `assets/hanken-grotesk-var.woff2`, `instrument-serif-{regular,italic}.woff2` | Self-hosted Latin subsets (Google Fonts, OFL). 78 KB total; two preloaded. |
| `config/settings_schema.json` | New "Skinterro design" group: brand blue, navy, scroll-reveal toggle. |
| `sections/sk-styleguide.liquid` + `templates/page.styleguide.json` | Internal style guide. View on any page with `?view=styleguide` (e.g. `/pages/about-us?view=styleguide`). Not linked anywhere. |

## Derived colour scale

Brand blue and navy are theme settings; the rest is derived in Liquid with `color_mix`, so changing the brand blue re-tints the whole Glacier scale.

| Token | Derivation | Default |
|---|---|---|
| `--color-mist` | brand 7% into white | #EFF7FB |
| `--color-glacier` | brand 22% into white | #CDE7F3 |
| `--color-glacier-deep` | brand 55% into white | #82C4E2 |
| `--color-brand-ink` | brand 62% with black | #115B7D |
| `--color-navy-soft` | navy 80% with brand | #0E3657 |

## Contrast (WCAG 2.2 AA)

| Pair | Ratio | Use |
|---|---|---|
| Navy on white | 16.52 | Body text, primary buttons |
| Slate #52627A on white | 6.20 | Secondary text |
| Slate on glacier | 4.82 | Secondary text on brand panels |
| Brand ink on white | 7.46 | Eyebrows, blue text |
| Orange deep on white | 4.98 | Orange as text |
| Line strong #74849A on white / mist | 3.81 / 3.52 | Form borders (3:1 non-text) |
| Brand #1B93CA on white | 3.46 | Icons and illustration only, never text |

## Verification

- Rendered at 390, 768 and 1440 (`docs/redesign/phase2/styleguide-*.jpg`). Derived variables compute to the values above; all three fonts load (`document.fonts` status `loaded`).
- Keyboard focus: 2px navy outline with 2px white gap on every `.sk` control. Needs `!important` because Avone `base.css` sets `a { outline: 0 !important }`.
- Reveal: only elements the script registers (`.sk-reveal-pending`) are hidden. Already-visible items, content added later by Section Rendering, and no-JS visitors are never hidden. Tested with a fast jump scroll and an injected node.
- Button demo: aria-busy → success state → idle in 1.2 s.
- Lighthouse accessibility on the style-guide page: 93. All remaining failures are old Avone header/footer elements (announcement marquee contrast, footer headings, 3 social icons under 24px), which Phase 3 replaces. The 768 px horizontal overflow is the same Avone marquee.
- `shopify theme check`: 253 issues, same as baseline; 0 in files touched by this phase.
- Console: only `shop.app` framing CSP on 127.0.0.1, a local-preview artefact.

## Rules for later phases

- New sections wrap content in `.sk` and use tokens only; no hard-coded colours or font sizes.
- Never put `data-sk-reveal` on a hero or any likely LCP element.
- Brand blue is never text. Use `--color-brand-ink` for blue text.
- Orange appears once per view at most (offer badge or progress fill).
