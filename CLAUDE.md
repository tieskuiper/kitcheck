# kitcheck.cc — notes for AI agents

Free cycling kit calculator for **road cyclists** (kitcheck.cc). Astro 7 static site, one React
island for the calculator, Tailwind 4, Cloudflare Pages. No backend: all API calls happen in the
browser. See `README.md` for setup, structure and deployment.

## Before you change the kit logic

Read **`docs/kit-logic.md`** first: the full algorithm (score, thresholds per zone, rain/wind/heat,
multi-hour rules, GPX) with tables generated from the engine.

- After any change to `src/lib/kitLogic.ts` (or `routeForecast.ts`, `rideDuration.ts`):
  run `pnpm docs:kit`, read the diff of the generated tables (that diff is the behaviour change),
  update the hand-written parts of the doc, and follow its checklist ("Changing the algorithm").
- `pnpm docs:kit:check` must pass before committing.
- Copy that quotes kit or numbers by hand (guide intros, `src/lib/guideContent.ts`, FAQs,
  how-it-works) must stay consistent with the engine. Prefer generated text from
  `src/lib/kitRanges.ts` / `src/lib/guideData.ts` over hard-coded numbers.

## Commands

```sh
set -a; source .env; set +a   # CENTRAL_LICENSE_KEY, needed for pnpm install (paid icon package)
pnpm dev | pnpm build | pnpm check
pnpm docs:kit | pnpm docs:kit:check
```

## Owner decisions (don't re-propose the alternatives)

- **Kit rule:** one pair of gloves and overshoes per ride. Never suggest swapping mid-ride.
- **Cold effort floor:** near freezing (≤ `COLD_EFFORT_FLOOR_C`), hard/race effort keeps the
  winter body kit and only mentions the lighter option.
- **Dry cold:** thermal gloves and overshoes, also well below freezing; waterproof only when
  rain is likely. The optional wind gilet below freezing in strong wind is deliberate.
- **Brand colour:** signal orange `#FF4D00` (v2.1, Dec 2026); text on it is ink, never white. At most one orange
  button per view. **Orange is never text** (owner override of the kit's signal-ink links and eyebrows, Dec 2026):
  signal is 3.0:1 on chalk. Links are ink with a permanent 2px signal underline (`.kc-inline-link`), action links add
  a signal arrow (`.kc-action`); footer and chart links get the line on hover (`.kc-hover-line`).
- **No labels above headings** (owner, Dec 2026): SectionHead and PageHero have no eyebrow. Labels only name data
  (Short answer, Feels like, form fields, table heads).
- **Temperature colour where temperatures are explained:** the temperature itself in its band colour via
  `TempTag.astro` (tables, lists, guide bands), never a loose swatch bar or dot.
- **Surfaces** (owner override of brand v2.1, Dec 2026): page stays chalk `#F4F3F0`; stone `#5F5E5A` and mist
  `#DCDAD3` a step darker (set in `global.css` `@theme`, brand.css untouched); the header gets a mist hairline once
  scrolled; the footer is ink with the on-ink logo, chalk links and `on-ink-muted` text. Tiles and segmented-control
  tracks on paper all use chalk (one gray), mist only for lines. The calculator is 50/50 on desktop.
- **One size per control:** every button 44px, 15px text, 20px sides; nav, °C/°F pill and menu button 44px
  (inner pills 38px, 14px). No per-page `!` size overrides on buttons.
- **Scope:** road cycling only (no gravel, MTB or commuting content).
- **Units:** °C by default; °F only for a US timezone or when the visitor chose it.
- **Privacy:** Google Analytics 4 only after explicit consent, with no consent-mode pings before
  that. No Cloudflare Web Analytics, no Plausible. Every new `localStorage` key or tracked event
  goes into `src/pages/privacy.astro` and `src/pages/cookies.astro`.
- **Design (v2.1 brand, Dec 2026):** for any UI, styling or asset work, follow `brand/BRAND-RULES.md`
  (the rulebook; it wins over older styles in the code) and `brand/BRAND.md` (full spec). Tokens are in
  `src/styles/brand.css`, a straight copy of `brand/css/brand.css`: don't edit it, project-only tokens go in
  `global.css`. Unbounded 600 for h1–h3 and numbers, DM Sans for everything else, Instrument Serif italic
  only as one `<em>` phrase in the homepage and /guide/ hero H1s. Sentence case, no forced lowercase.
  Temperature colours only via `getTempBand()` in `src/lib/tempBand.ts`. No drawn circles or arrows
  (owner, Dec 2026: no wavy underline either; links use the straight signal underline). Favicon = the bare cap emblem (dark-mode aware
  `public/favicon.svg`), not the app tile; the tile stays for apple-touch-icon and the manifest. Header and
  footer logo 20px desktop / 18px mobile (owner: the kit's 26px was too big). The kit result keeps the
  illustrated item icons instead of the kit's checkbox list: artwork in `brand/kit-icons/` (`final/` is
  inlined by `kitIcons.ts`, `work/` is the editable version; workflow in its README, `pnpm icons:check`).
  Propose style changes small first.
- **Pages:** few strong pages over many near-duplicates (no separate °F pages).
- **Brand-neutral:** no product recommendations, affiliate links or ads in the advice.

## Workflow

- Work on `develop` or a feature branch. `main` is production and protected: changes only via a
  pull request.
- Commits are signed through 1Password; if signing fails, ask the owner to unlock it instead of
  bypassing it.
- When guide content changes, bump `CONTENT_UPDATED` in `src/lib/site.ts` and add a line to
  `CHANGELOG.md`.
- New third-party domains need an entry in the CSP in `public/_headers`.
