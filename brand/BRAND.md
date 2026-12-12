# KitCheck — brand spec (v2.1, December 2026)

Single source of truth for restyling kitcheck.cc (Astro + Tailwind CSS v4) and the iOS app. This spec covers **look and feel** only: logo, colour, type, size, shape, favicon/OG. It does not change functionality, routes, copy or SEO.

**v2.1 changes:** punchier orange (`#FF4D00`), a temperature scale that reads as temperature (blue → green → yellow → red), strict font roles, no drawn circles or pointers, and a smaller, tighter scale overall.

See `reference.png` (and `reference.html`) for how it all looks together.

---

## 1. Concept

The moment at the door before a ride: check the sky, check the kit. The symbol is the **cotton cycling cap**, reduced to two shapes: a crown with a dark centre panel, and a peak. Around it the brand is calm, compact and precise: chalk pages, ink type, **one bright orange cap**.

---

## 2. Logo

Files in `logo/` and `icons/`. All SVGs are outlined: no fonts needed. **Never retype the wordmark.**

| Use | File |
| --- | --- |
| Site header, footer, light backgrounds | `logo/kitcheck-logo.svg` (emblem + wordmark) |
| On ink (dark) backgrounds | `logo/kitcheck-logo-on-ink.svg` |
| On orange backgrounds | `logo/kitcheck-logo-on-orange.svg` |
| Square spaces | `logo/kitcheck-logo-stacked.svg`, `-stacked-on-ink.svg` |
| Emblem alone (no tile): section mark, 404, pattern | `logo/kitcheck-emblem*.svg` |
| Wordmark alone (rare) | `logo/kitcheck-wordmark.svg`, `-chalk.svg` |
| Sticker (decorative) | `elements/sticker.svg` |

Rules:
- **The logo = emblem + wordmark, no tile.** The orange rounded-square tile (`icons/app-icon-*.svg`) is **only** for places where the mark stands alone: app icon, favicon, social avatar, push notification. **Never put the tile next to the wordmark.**
- Header logo height: **26px** desktop, **22px** mobile. Minimum width 88px. Clear space ≈ the height of the cap's peak.
- Cap colours per background are baked into the files. Don't recolour, rotate, outline or add effects.
- `<a href="/" aria-label="KitCheck home"><img src="/kitcheck-logo.svg" alt="kitcheck"></a>`. In running text: **KitCheck**.

---

## 3. Favicon, app icons, OG

Put `icons/*` and `og/og-default.png` in `public/`.

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#F4F3F0">
<meta property="og:image" content="https://kitcheck.cc/og-default.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
```

`site.webmanifest`:
```json
{
  "name": "KitCheck",
  "short_name": "KitCheck",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ],
  "theme_color": "#F4F3F0",
  "background_color": "#F4F3F0",
  "display": "standalone"
}
```

`apple-touch-icon.png` and `app-icon-1024-ios.png` are full-bleed (iOS rounds them). `app-icon-1024.png` has the squircle baked in. Keep page-specific OG images if they exist; restyle generated ones to match `og/og-default.png`.

---

## 4. Colour

Mostly chalk, one bright cap. Rough share of a page: chalk 50%, paper 20%, ink 15%, signal ≤10%.

| Token | Hex | Use |
| --- | --- | --- |
| `chalk` | `#F4F3F0` | Page background |
| `paper` | `#FFFFFF` | Cards, inputs, kit list |
| `mist` | `#E4E3DF` | Hairlines, tracks, dividers |
| `ink` | `#111111` | Text, icons |
| `stone` | `#6B6A66` | Secondary text, labels (4.9:1 on chalk) |
| `signal` | `#FF4D00` | Brand orange: primary button, emblem, checked/active states, the one highlight per view |
| `signal-hover` | `#FF6A26` | Hover on signal fills |
| `on-signal` | `#111111` | Text on signal (5.7:1). **Never white on orange** |
| `signal-ink` | `#B93800` | Orange as text: inline links, eyebrows (5.2:1) |
| `cream` | `#F6EFE2` | Only inside the cap artwork |

### Temperature scale (data only)

Seven bands, one per guide page. They follow the colours people already read as temperature: deep blue, blue, sky, green, yellow, orange, red.

| Band | Range | Guide | Hex | Text on it |
| --- | --- | --- | --- | --- |
| `temp-freezing` | ≤ −3 °C | −5° | `#3F3AB8` | white |
| `temp-cold` | −2…2 °C | 0° | `#2D7DEB` | ink |
| `temp-chilly` | 3…7 °C | 5° | `#45BDE6` | ink |
| `temp-cool` | 8…12 °C | 10° | `#4FC08D` | ink |
| `temp-mild` | 13…17 °C | 15° | `#F2CF30` | ink |
| `temp-warm` | 18…22 °C | 20° | `#FF9A1A` | ink |
| `temp-hot` | ≥ 23 °C | 25° | `#D42F25` | white |

Use them only where a value is a temperature: the scale on the result, the chart, the guide page headers. Flat fills, 2px gaps, never a gradient, never decoration. Always show the number next to the colour.

Dark theme (optional, `.dark` on `<html>`): chalk `#121211`, paper `#1C1C1A`, mist `#2A2A27`, ink `#F4F3F0`, stone `#A6A49C`, signal-ink `#FF7A40`. Signal and temperature colours stay.

---

## 5. Type: three families, fixed roles

Install (self-hosted):
```bash
npm i @fontsource-variable/unbounded @fontsource-variable/dm-sans @fontsource/instrument-serif
```
```js
import '@fontsource-variable/unbounded';
import '@fontsource-variable/dm-sans';
import '@fontsource/instrument-serif/400-italic.css'; // italic only — it has exactly one job
```

### Who does what

| Family | Role | Weights | Never |
| --- | --- | --- | --- |
| **Unbounded** | Headings (hero, h1–h3) and numbers (temperatures, times, km/h values) | 600 headings · 700 big numbers | Body text, buttons, nav, labels, inputs, anything longer than one line on mobile |
| **DM Sans** | Everything else: body, lead, UI, buttons, nav, labels, inputs, captions, units, h4–h6 | 400 text · 500 UI · 600 buttons/labels/emphasis | Display headlines |
| **Instrument Serif** *(italic)* | One closing phrase (1–3 words) inside the **hero H1 only** | 400 italic | Anywhere else: not in h2/h3, cards, UI, body, quotes or links. Max once per page, and only on the homepage and guide/landing heroes |

Casing: write headings in **sentence case** as the text already is; no forced lowercase or uppercase. Only `label` is uppercase. The lowercase `kitcheck` exists only in the logo.

### Scale (desktop / mobile ≤ 640px)

| Role | Family | Size / line-height | Tracking |
| --- | --- | --- | --- |
| `hero` (page H1 on hero) | Unbounded 600 | 44/48 · 32/38 | −3% |
| `h1` (page title, no hero) | Unbounded 600 | 32/38 · 26/32 | −2.5% |
| `h2` (section) | Unbounded 600 | 24/30 · 20/26 | −2% |
| `h3` (card title) | Unbounded 600 | 18/24 · 17/22 | −1% |
| `num-xl` (feels-like on result) | Unbounded 700, tabular | 56 · 44 | −3.5% |
| `num` (values in strips/tables) | Unbounded 600, tabular | 20/24 | −1% |
| `lead` | DM Sans 400 | 18/28 · 17/26 | 0 |
| `body` | DM Sans 400 | 16/24 | 0 |
| `small` | DM Sans 400 | 14/20 | 0 |
| `label` (eyebrow, field label, column head) | DM Sans 600 caps, stone | 12/16 | +6% |
| button / nav | DM Sans 600 / 500 | 15 / 14 | 0 |

### Allowed combinations

| Context | Pattern |
| --- | --- |
| Hero | `label` (optional) → `hero` in Unbounded with an optional `<em>` serif closing phrase → `lead` → primary button |
| Section | `label` → `h2` → `body` |
| Card | `h3` (or `label`) → `body`/`small` |
| Data (result, conditions, chart) | value in `num` / `num-xl` + unit in DM Sans 500 stone (`.kc-unit`) + `label` above |
| UI (forms, nav, buttons, tables, footer) | DM Sans only |

Rules of thumb: max **two families per component** (the hero is the only place three may meet). One heading level per card. No italics anywhere except the hero accent. Bold emphasis inside body text is DM Sans 600, never Unbounded.

Hero example (keep the existing H1 words; only wrap the last phrase):
```html
<h1 class="kc-hero">What to wear cycling <em>today.</em></h1>
```

---

## 6. Size, shape, layout: compact

- Container 1152px; gutters 24px desktop, 16px mobile.
- Section spacing **80px** desktop / **56px** mobile. Card padding **20px** / **16px**. Gaps between cards 12px.
- Radii: chips, temp bands, checkboxes **6px** · inputs, cards **12px** · large panels, result card **16px** · buttons, nav, toggles **pill**.
- Controls: buttons and inputs **44px** tall (touch-safe), small buttons 36px; nav items ~32px inside a pill.
- **Flat**: cards are paper on chalk, no border, no shadow. Only floating layers get `shadow-pop`.
- Sections open with space or a `label`. No coloured section backgrounds, except at most one ink band per page.

---

## 7. Components (restyle what exists; recipes in `css/brand.css`)

- **Header**: logo left (26px), pill nav (`.kc-nav`, DM Sans 500 14px), °C/°F pill toggle right. Chalk, no border; sticky allowed with `chalk/90` + backdrop blur.
- **Primary button** (`.kc-btn .kc-btn-primary`): orange pill, 44px, DM Sans 600 15px, `arrow-right.svg`. **One per view.**
- **Secondary button** (`.kc-btn .kc-btn-secondary`): 1.5px ink outline pill.
- **Links**: `signal-ink`, underline on hover. One main text link per view may use `.kc-wave` (the wavy underline); it is the only drawn element left in the brand.
- **Inputs**: paper, 12px radius, 44px, 1px mist or no border, 2px ink focus ring; `label` above in stone.
- **Segmented control / effort picker**: mist track pill; selected segment paper pill, DM Sans 600.
- **Slider**: mist track, signal thumb with 2px ink ring.
- **Result card** (`.kc-panel`): `label` with day · time · place; feels-like in `num-xl` with `°C` as `.kc-unit`; one line of context in `small` stone; the temperature scale (`.kc-scale`, current band outlined). **No drawn circle.**
- **Conditions strip**: cells with `label` + `num` value + unit, divided by mist hairlines.
- **Kit list**: paper card; rows divided by mist; round checkbox (`.kc-check`); item DM Sans 500 16px; zone ("core", "hands") as DM Sans 400 14px stone on the right; "why" line in `small` stone.
- **Temperature chart / guide**: band colour as a small swatch or header strip next to the number (`num`), text colours per the table above.
- **Footer**: chalk, logo, link columns (DM Sans 14px), "Weather data: Open-Meteo" in `small` stone.

---

## 8. Voice (only for microcopy touched during the restyle)

Direct, dry, specific. Say the kit, not the weather. Numbers over adjectives. Units attached (`6 °C`, `18 km/h`). 24h clock. No exclamation marks, no emoji. Don't rewrite SEO copy.

---

## 9. Iconography

Line icons, 20–24px, 1.75–2px stroke, round caps, `currentColor` (ink). No emoji, no icons in coloured circles.

---

## 10. Don'ts

- No tile next to the wordmark; no retyped wordmark.
- No white text on orange; no orange text on orange.
- No serif outside the hero accent. No Unbounded for buttons, nav, labels or paragraphs. No forced lowercase headings.
- No drawn circles, arrows or scribbles (only the optional wavy link underline).
- No gradients (except inside the app-icon tile), glows, card shadows or coloured borders.
- No temperature colours as decoration.
- No oversized type: nothing above 44px except the 56px feels-like number.
- Remove v1 leftovers: Space Grotesk, JetBrains Mono, boxed 2px-border cards, the old coral `#FF5130`.
