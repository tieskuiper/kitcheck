# Kit icons

The illustrations next to each item in the kit recommendation (calculator and guide pages).
31 icons, one per piece of kit the engine can recommend.

| Folder | What it is | Who uses it |
| --- | --- | --- |
| `final/` | The finished SVGs. Small and clean, 64×64 viewBox. | The site and app: `src/components/calculator/kitIcons.ts` inlines these files at build time. |
| `work/` | The same artwork as an editable file: 512px artboard, shapes named by palette role (`signal-1`, `ink-2` …) inside an `artwork` group. | You, in Illustrator, Figma or similar. |

Changing a file in `final/` changes the site on the next build. `work/` is never read by the site.

## Style

Flat shapes in the cap emblem's language: no outlines, no gradients, no shadows. Real road-kit cuts, brand-neutral (no logos).
Versions of the same item differ in a visible detail (light vs thermal winter gloves, rain vs thermal overshoes), not only in the label.

| Role | Hex | Use |
| --- | --- | --- |
| `signal` | `#FF4D00` | Main colour, accents |
| `ink` | `#111111` | Dark kit, details |
| `cream` | `#F6EFE2` | Details on dark kit |
| `cream-deep` | `#E7DDC9` | Mesh backs |
| `light` | `#E4D8C0` | Body of light garments (holds on white) |
| `stone` | `#BDBAB2` | Soles, translucent rain shells |
| `charcoal` | `#3A3A38` | Seams, tread, quiet details |

## Improving an icon

1. Open `work/<name>.svg` and edit it on the 64×64 artboard. Keep the artwork inside it, centred, with about 3px of space to the edge.
2. Save the work file.
3. Export to `final/<name>.svg`. In Illustrator, use *File → Export → Export As → SVG*:
   - Styling: **Presentation Attributes** (not internal CSS: classes would clash when several icons sit on one page);
   - Font: convert to outlines; Images: none;
   - Object IDs: minimal;
   - Decimals: 2;
   - Minify on, Responsive on (keeps the viewBox, drops the fixed size).
4. Check the root tag is `<svg … viewBox="0 0 64 64">`, then run `pnpm icons:check` and look at the calculator locally.

## Adding an icon

Add the two files with the same kebab-case name, add the name to `KIT_ICON_NAMES` in `src/components/calculator/kitIcons.ts`, and add a rule in `RULES` that maps the engine's item name to it. `pnpm icons:check` fails if the files and the list don't match.
