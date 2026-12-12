/**
 * Kit illustrations in the cap emblem's language (brand v2.1): flat shapes, no outlines, 64px grid.
 * Cuts follow real road kit (reference: Pas Normal Studios product shots, used for form only;
 * the icons stay brand-neutral). Palette: signal (main), ink (dark kit, details), cream (light
 * kit, details), stone grey for shoe soles and translucent rain shells.
 * Versions of the same item differ in a visible detail, not only the label:
 *   gloves: light (slim, smooth long cuff) · thermal winter (bulky, fleece cuff, tab) ·
 *           waterproof winter (bulky, sealed orange cuff) · mitts (cut-off fingers, mesh back)
 *   overshoes: light rain (ankle-high, translucent) · thermal (mid-calf) · waterproof (taped seam) ·
 *              waterproof winter (thick, reflective heel) · toe covers (front only)
 *   base layer: sleeveless mesh · thermal long-sleeve grid
 *   jerseys: jersey · lightweight summer (cream) · long-sleeve · winter/softshell (high collar)
 *   jackets: rain (no hood, high collar, dropped tail) · packable (light, low collar) · insulated
 *
 * The artwork lives in brand/kit-icons/: `final/*.svg` is what the site renders (inlined at build
 * time), `work/*.svg` is the editable version with named shapes. Workflow: brand/kit-icons/README.md.
 * `kitIconFor(name)` maps every item name the engine outputs to an icon; `pnpm icons:check` checks
 * that every icon has a valid final file.
 */
// Final artwork, inlined as strings at build time (Vite ?raw), keyed by file name
const FILES = import.meta.glob('../../../brand/kit-icons/final/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const ICONS: Record<string, string> = Object.fromEntries(
  Object.entries(FILES).map(([path, svg]) => [path.split('/').pop()!.replace(/\.svg$/, ''), svg])
)

export const KIT_ICON_NAMES = [
  'cap',
  'light-cap',
  'skull-cap',
  'helmet',
  'jersey',
  'lightweight-jersey',
  'long-sleeve-jersey',
  'winter-jersey',
  'base-layer',
  'thermal-base-layer',
  'gilet',
  'rain-jacket',
  'packable-jacket',
  'insulated-jacket',
  'arm-warmers',
  'light-gloves',
  'winter-gloves',
  'waterproof-winter-gloves',
  'fingerless-gloves',
  'bib-shorts',
  'bib-tights',
  'thermal-bib-tights',
  'knee-warmers',
  'leg-warmers',
  'socks',
  'thermal-socks',
  'toe-covers',
  'rain-overshoes',
  'thermal-overshoes',
  'waterproof-overshoes',
  'waterproof-winter-overshoes',
] as const
export type KitIcon = typeof KIT_ICON_NAMES[number]

/** Every item name the engine outputs → its illustration (order matters: specific before general) */
const RULES: [RegExp, KitIcon][] = [
  [/skull cap/i, 'skull-cap'],
  [/light cap/i, 'light-cap'],
  [/cap/i, 'cap'],
  [/helmet/i, 'helmet'],
  [/insulated/i, 'insulated-jacket'],
  [/packable/i, 'packable-jacket'],
  [/rain jacket/i, 'rain-jacket'],
  [/gilet/i, 'gilet'],
  [/thermal.*base layer/i, 'thermal-base-layer'],
  [/base layer/i, 'base-layer'],
  [/winter jersey|softshell/i, 'winter-jersey'],
  [/long-sleeve/i, 'long-sleeve-jersey'],
  [/lightweight/i, 'lightweight-jersey'],
  [/jersey/i, 'jersey'],
  [/arm warmers/i, 'arm-warmers'],
  [/knee warmers/i, 'knee-warmers'],
  [/leg warmers/i, 'leg-warmers'],
  [/bib shorts/i, 'bib-shorts'],
  [/thermal bib tights/i, 'thermal-bib-tights'],
  [/bib tights/i, 'bib-tights'],
  [/fingerless|no gloves/i, 'fingerless-gloves'],
  [/waterproof winter gloves/i, 'waterproof-winter-gloves'],
  [/winter gloves/i, 'winter-gloves'],
  [/gloves/i, 'light-gloves'],
  [/toe covers/i, 'toe-covers'],
  [/rain overshoes/i, 'rain-overshoes'],
  [/waterproof winter overshoes/i, 'waterproof-winter-overshoes'],
  [/waterproof overshoes/i, 'waterproof-overshoes'],
  [/overshoes/i, 'thermal-overshoes'],
  [/thermal socks/i, 'thermal-socks'],
  [/socks/i, 'socks'],
]

export function kitIconFor(name: string): KitIcon | null {
  return RULES.find(([re]) => re.test(name))?.[1] ?? null
}

/** The icon's final SVG at a given size, decorative (aria-hidden), ready for innerHTML */
export function kitIconSvg(icon: KitIcon, size = 52): string {
  const svg = ICONS[icon]
  if (!svg) return ''
  return svg
    .replace(/<\?xml[^>]*>\s*/, '')
    .replace(/<svg\b([^>]*)>/, (_, attrs: string) =>
      `<svg${attrs.replace(/\s(width|height)="[^"]*"/g, '')} width="${size}" height="${size}" aria-hidden="true" focusable="false">`)
}
