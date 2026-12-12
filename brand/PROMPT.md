I'm rebranding kitcheck.cc. The new brand kit is in `brand/` at the repo root (unzipped `kitcheck-brand`). Read `brand/BRAND.md` fully and look at `brand/reference.png` before changing anything.

**Goal:** restyle the site to the new brand. This is a visual rebrand only:
- Do NOT change functionality, routes, URLs, data/weather logic, the recommendation engine, structured data, meta titles/descriptions or the text of H1s/headings and body copy. SEO must stay intact.
- Only touch markup where needed to apply the new styles (classes, wrapper spans for the two-part headline, logo/img swaps).

**Do it in this order, one step per commit, and show me the diff summary after each step:**

1. **Audit.** List the current design tokens, fonts, colours, logo/favicon files and the components/layouts that use them (header, footer, buttons, inputs, calculator, result/kit list, temperature chart, guide pages, OG generation). Tell me what will change. Wait for my OK.
2. **Foundation.**
   - `npm i @fontsource-variable/unbounded @fontsource/instrument-serif @fontsource-variable/dm-sans`; import them as in BRAND.md §5. Remove the old font imports (Space Grotesk, JetBrains Mono, DM Sans from Google Fonts if loaded remotely).
   - Copy `brand/css/brand.css` into the styles folder and `@import` it after `@import "tailwindcss";` (Tailwind v4, CSS-first `@theme`). Replace old colour/font tokens with the new ones and remove dead tokens.
   - Base styles: chalk background, ink text, DM Sans body at 17px.
3. **Logo, favicon, OG.** Copy `brand/logo/*`, `brand/icons/*` and `brand/og/og-default.png` into `public/` (favicons at the root). Update the `<head>` in the base layout exactly as in BRAND.md §3, add `site.webmanifest`. Replace the header and footer logo with `kitcheck-logo.svg` (32px desktop, 28px mobile; ink version on dark sections). Restyle any OG image generator to the new look.
4. **Typography.** Apply the fixed font roles from BRAND.md §5 strictly. Unbounded 600 for h1–h3 and numbers. DM Sans for everything else, including buttons, nav, labels, inputs and units. Instrument Serif italic only for one closing phrase inside a hero H1 (`<em>`), max once per page. Use sentence case as written, with no forced lowercase. Use the compact scale (hero 44px, h2 24px, body 16px; mobile values included). Keep the existing heading text; only wrap the last phrase of hero H1s in `<em>` where it reads naturally.
5. **Components.** Restyle header (pill nav, °C/°F pill), buttons (one orange primary per view), inputs, segmented controls, sliders, cards/panels (paper on chalk, flat, 16/24px radius), result card (circled feels-like, temperature scale), kit list (round checkboxes, serif zone labels), temperature chart/guide pages (temp colours only for data), footer. Use the `.kc-*` classes from brand.css or Tailwind utilities with the new tokens.
6. **Details.** Apply the temperature scale colours (7 bands, BRAND.md §4) to the result scale, the chart and the guide page headers. Use the optional wavy underline (`.kc-wave`) on at most one main text link per view. Don't add drawn circles, arrows or scribbles.
7. **Clean-up and check.**
   - Remove old styles: Space Grotesk, mono labels, boxed 2px-border cards, the old coral #FF5130, old logo/favicon files, and any oversized type.
   - Check contrast (no white text on orange) and focus states, plus mobile at 390px and desktop at 1440px.
   - Verify Lighthouse SEO and accessibility scores didn't drop, fonts preload correctly, and CLS from font swap is minimal.
   - Give me before/after screenshots of the homepage, a guide page and the result state.

Stack: Astro, Tailwind CSS v4, Alpine.js where needed, deployed on Cloudflare. Use the latest stable versions and current best practices. Keep changes small and targeted; ask before anything structural.
