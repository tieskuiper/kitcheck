# KitCheck brand rules (v2.1) for Claude Code

> Put this file in the repo at `.claude/brand-rules.md` and add one line to `CLAUDE.md`:
> `For any UI, styling or asset work, follow .claude/brand-rules.md. It overrides older styles in the codebase.`
>
> Assets (logos, icons, OG, CSS) live in `brand/` (from the KitCheck brand kit). This file is the rulebook; when code and this file disagree, this file wins.

---

## 0. Scope and hard limits

This is a **visual rebrand**. You may change styles, classes, fonts, colours, spacing, logo/favicon/OG files and small wrapper markup.

You may **not** change:
- routes, URLs, redirects, sitemap, robots
- meta titles/descriptions, canonical tags, structured data (JSON-LD)
- the **text** of headings and body copy (wrapping a phrase in `<em>` is allowed, rewording is not)
- the weather/recommendation logic, data fetching, calculator behaviour
- alt texts that are already descriptive

Work in small steps, one concern per commit. Before a structural change (new component, new layout), ask.

---

## 1. The brand in one paragraph

KitCheck answers "what do I wear on the bike today?". The symbol is a **cotton cycling cap**. The look is **calm, compact and precise**: chalk-coloured pages, black type, and **one bright orange** used sparingly. It should feel solid, clean and logical: no decoration for its own sake, nothing oversized, every font with one job.

---

## 2. Tokens (single source of truth)

Use these via `brand/css/brand.css` (Tailwind v4 `@theme`). **Never hard-code hex values or font stacks in components**; use the token utilities (`bg-chalk`, `text-ink`, `bg-signal`, `font-display`, `text-h2`, `rounded-card` …).

### Colour

| Token | Hex | Use |
| --- | --- | --- |
| `chalk` | `#F4F3F0` | Page background |
| `paper` | `#FFFFFF` | Cards, inputs, kit list |
| `mist` | `#E4E3DF` | Hairlines, tracks, dividers |
| `ink` | `#111111` | Text, icons |
| `stone` | `#6B6A66` | Secondary text, labels |
| `signal` | `#FF4D00` | Brand orange: primary button, emblem, active/checked states |
| `signal-hover` | `#FF6A26` | Hover on orange fills |
| `on-signal` | `#111111` | Text on orange |
| `signal-ink` | `#B93800` | Orange as text (links, eyebrows) |
| `cream` | `#F6EFE2` | Only inside the cap artwork |

Page budget: chalk ≈ 50%, paper ≈ 20%, ink ≈ 15%, **signal ≤ 10%**. One orange highlight per view besides the logo.

### Temperature colours (data only)

| Token | Range | Guide | Hex | Text on it |
| --- | --- | --- | --- | --- |
| `temp-freezing` | ≤ −3 °C | −5° | `#3F3AB8` | white |
| `temp-cold` | −2…2 °C | 0° | `#2D7DEB` | ink |
| `temp-chilly` | 3…7 °C | 5° | `#45BDE6` | ink |
| `temp-cool` | 8…12 °C | 10° | `#4FC08D` | ink |
| `temp-mild` | 13…17 °C | 15° | `#F2CF30` | ink |
| `temp-warm` | 18…22 °C | 20° | `#FF9A1A` | ink |
| `temp-hot` | ≥ 23 °C | 25° | `#D42F25` | white |

Only where a value **is** a temperature (result scale, temperature chart, guide headers). Always next to the number. Flat fills, 2px gaps, no gradients, no decorative use. Map temperature → band in **one shared helper** (e.g. `getTempBand(celsius)`) used by web and app; never duplicate the thresholds.

### Shape and space

- Radii: `6px` chips, temp bands, checkboxes · `12px` inputs, cards · `16px` big panels, result card · `rounded-full` buttons, nav, toggles.
- Container 1152px; gutters 24px (desktop) / 16px (mobile).
- Section spacing 80px / 56px. Card padding 20px / 16px. Card gaps 12px.
- Controls 44px tall (small buttons 36px).
- **Flat**: paper on chalk, no borders, no card shadows. `shadow-pop` only for floating layers (autocomplete, toast, sheet).

---

## 3. Type: three fonts, one job each

| Font | Job | Weight | Never use for |
| --- | --- | --- | --- |
| **Unbounded** (`font-display`) | Headings h1–h3 and numbers (temperatures, times, km/h, %) | 600 · 700 only for the big feels-like number | Body, buttons, nav, labels, inputs, units, h4–h6, anything over one line on mobile |
| **DM Sans** (`font-sans`) | Everything else: body, lead, buttons, nav, labels, inputs, captions, units, footer, h4–h6 | 400 text · 500 UI · 600 buttons, labels, emphasis | Display headlines |
| **Instrument Serif italic** (`font-serif`) | One closing phrase (1–3 words) inside the **hero H1** | 400 italic | Everything else: h2/h3, cards, UI, body, quotes, links. Max **once per page** |

Install: `@fontsource-variable/unbounded`, `@fontsource-variable/dm-sans`, `@fontsource/instrument-serif` (import **400-italic only**). Remove any other web fonts.

### Scale

| Role | Desktop | Mobile ≤ 640px | Notes |
| --- | --- | --- | --- |
| `hero` | 44/48 | 32/38 | Unbounded 600, −3% |
| `h1` (no hero) | 32/38 | 26/32 | Unbounded 600 |
| `h2` | 24/30 | 20/26 | Unbounded 600 |
| `h3` | 18/24 | 17/22 | Unbounded 600 |
| `num-xl` | 56 | 44 | Unbounded 700, tabular |
| `num` | 20/24 | 20/24 | Unbounded 600, tabular |
| `lead` | 18/28 | 17/26 | DM Sans 400 |
| `body` | 16/24 | 16/24 | DM Sans 400 |
| `small` | 14/20 | 14/20 | DM Sans 400 |
| `label` | 12/16 | 12/16 | DM Sans 600, UPPERCASE, +6%, `stone` |
| button / nav | 15 / 14 | 15 / 14 | DM Sans 600 / 500 |

**Nothing larger than 44px except the 56px feels-like number.**

### Combination rules

| Context | Allowed pattern |
| --- | --- |
| Hero | `label` (optional) → `hero` H1 with optional `<em>` serif phrase → `lead` → primary button |
| Section | `label` (optional) → `h2` → `body` |
| Card | `h3` **or** `label` → `body` / `small` |
| Data | `label` → value in `num`/`num-xl` + unit in DM Sans 500 `stone` |
| UI (forms, nav, buttons, tables, footer) | DM Sans only |

- Max **two fonts per component**; the hero is the only place all three meet.
- **Sentence case** everywhere as written. No `uppercase`/`lowercase` on headings. Only `label` is uppercase.
- No italics except the hero accent. Emphasis in body = DM Sans 600.
- Units are never in Unbounded: `<span class="font-display">6</span><span class="unit">°C</span>`.

Hero pattern:
```html
<h1 class="kc-hero">What to wear cycling <em>today.</em></h1>
```

---

## 4. Logo, favicon, OG

- **Logo = emblem + wordmark, no tile**: `brand/logo/kitcheck-logo.svg` (light), `-on-ink.svg`, `-on-orange.svg`, `-stacked*.svg`. Header height **26px** desktop / **22px** mobile. `<a href="/" aria-label="KitCheck home"><img src="/kitcheck-logo.svg" alt="kitcheck" width="…" height="26"></a>`
- **App-icon tile** (`brand/icons/app-icon-*.svg`) **only** where the mark stands alone: favicon, app icon, social avatar. **Never next to the wordmark.**
- Never retype the wordmark in a font. Never recolour, outline or rotate the logo.
- Favicons in `public/`: `favicon.ico`, `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, plus `site.webmanifest` (`theme_color` and `background_color` `#F4F3F0`).
- Default OG: `brand/og/og-default.png` (1200×630). Generated OG images follow the same layout: chalk background, logo top-left, hero headline centred (Unbounded + one serif phrase), orange `kitcheck.cc` pill.

---

## 5. Components

| Component | Rules |
| --- | --- |
| Header | Logo left; pill nav (`paper` bg, DM Sans 500 14px, active = ink pill with chalk text); °C/°F pill toggle right. Chalk, no border. Sticky allowed with `chalk/90` + blur |
| Primary button | Orange pill, 44px, DM Sans 600 15px, ink text, arrow icon. **One per view** |
| Secondary button | 1.5px ink outline pill (inset shadow), ink text; hover inverts |
| Links | `signal-ink`, underline on hover. One main text link per view may use `.kc-wave` (the only drawn element) |
| Inputs / selects | Paper, 12px radius, 44px, no or 1px mist border, 2px ink focus ring; `label` above |
| Segmented control | Mist track pill; selected = paper pill, DM Sans 600 |
| Slider | Mist track, orange thumb with 2px ink ring |
| Result card | Paper, 16px radius. `label` "Tue 07:30 · Leiden · 2h 30m" → feels-like in `num-xl` + unit → one `small` stone line → 7-band scale with current band outlined in ink |
| Conditions strip | Cells: `label` + `num` + unit; mist hairline dividers |
| Kit list | Paper card; mist row dividers; round checkbox (ink ring → orange fill + ink tick); item DM Sans 500 16px; zone ("core") DM Sans 14px stone, right-aligned |
| Temperature chart / guide | Band colour as swatch or header strip beside the number; text colour per the table |
| Footer | Chalk; logo; link columns DM Sans 14px; "Weather data: Open-Meteo" in `small` stone |

Icons: line, 20–24px, 1.75–2px stroke, round caps, `currentColor`. No emoji, no icons in coloured circles.

---

## 6. Never

- Hard-coded colours or font stacks in components
- White text on orange, orange text on orange
- Serif outside the hero accent; Unbounded for buttons, nav, labels, units or paragraphs; forced lowercase or uppercase headings
- Drawn circles, arrows, scribbles (only the optional wavy link underline)
- Gradients (except inside the app-icon tile), glows, card shadows, coloured borders
- Temperature colours as decoration
- Type above 44px (except the 56px feels-like)
- The app-icon tile next to the wordmark
- Leftovers: Space Grotesk, JetBrains Mono, coral `#FF5130`, 2px boxed cards, old logos/favicons

---

## 7. Audit checklist (run this first, then fix in order)

Search the codebase and report each item as ✅ / ❌ with file paths:

1. **Fonts**: only Unbounded, DM Sans and Instrument Serif (italic) are loaded; no Google Fonts `<link>` left; Unbounded/DM Sans above-the-fold files preloaded.
2. **Hard-coded values**: `grep -rnE "#[0-9a-fA-F]{3,6}\b|rgb\(|font-family" src/` outside `brand.css`. Replace with tokens.
3. **Old brand leftovers**: `Space Grotesk`, `JetBrains`, `FF5130`, `FF7A1A`, `mono`, old logo/favicon filenames.
4. **Font roles**: every `font-display`/Unbounded usage is a heading or a number; every button, nav item, label, input and unit is DM Sans.
5. **Serif**: appears only inside hero H1s, max once per page.
6. **Casing**: no `uppercase`/`lowercase` on headings; labels are the only uppercase text.
7. **Sizes**: no font size above 44px except `num-xl`; mobile overrides present.
8. **Orange budget**: exactly one primary (orange) button per view; orange text uses `signal-ink`; no white on orange.
9. **Temperature colours**: one shared `getTempBand()` helper with the 7 thresholds; used by result, chart and guides; not used decoratively.
10. **Drawn elements**: no circles/arrows/scribbles; at most one `.kc-wave` per view.
11. **Shape**: radii only 6 / 12 / 16 / full; no card borders or shadows.
12. **Logo/favicon/OG**: header uses `kitcheck-logo.svg` at 26/22px with width/height set; tile never beside the wordmark; full favicon set and manifest in `public/`; OG image(s) restyled.
13. **Accessibility**: contrast ≥ 4.5:1 for text (≥ 3:1 for large text and UI); visible focus ring; touch targets ≥ 44px.
14. **SEO unchanged**: titles, descriptions, headings text, JSON-LD and URLs identical to before (diff them).
15. **Performance**: no CLS from font swap (`size-adjust` / matching fallbacks if needed); Lighthouse SEO/accessibility not lower than before.

Fix order: fonts and tokens → logo/favicon/OG → typography roles and sizes → components → temperature colours → clean-up → re-run the checklist and show before/after screenshots (home, a guide page, result state; 390px and 1440px).
