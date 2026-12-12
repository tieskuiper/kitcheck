/**
 * Kit illustrations in the cap emblem's language (brand v2): flat shapes, no outlines, 64px grid.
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
 * `kitIconFor(name)` maps every item name the engine outputs to an icon.
 */
// L = body of light garments (a step deeper than cream so they hold on white), C = cream details
const O = '#FF5130', K = '#111111', C = '#F6EFE2', C2 = '#E7DDC9', L = '#E4D8C0', S = '#BDBAB2', D = '#3A3A38'

// ── Shared garment parts ──
const torso = 'M22 9 Q32 15 42 9 L45 11 L45 55 Q32 58 19 55 L19 11 Z'
const shortSleeves = 'M22 9 L9 16 L5 29 L14 32 L19 24 Z M42 9 L55 16 L59 29 L50 32 L45 24 Z'
const sleeveBands = 'M5 29 L14 32 L15.2 28.6 L6.2 25.6 Z M59 29 L50 32 L48.8 28.6 L57.8 25.6 Z'
const longSleeves = 'M22 9 L11 15 L5 45 L12 46.5 L19 25 Z M42 9 L53 15 L59 45 L52 46.5 L45 25 Z'
const cuffs = 'M5.6 42 L12.6 43.5 L12 46.5 L5 45 Z M58.4 42 L51.4 43.5 L52 46.5 L59 45 Z'
const lowCollar = 'M26 11 Q32 15 38 11 L38 14 Q32 18 26 14 Z'
const highCollar = 'M25 5 L39 5 L40 12 Q32 16 24 12 Z'
const dropTail = 'M19 52 Q32 57 45 52 L45 55 Q32 60 19 55 Z'
const zip = (fill: string, y = 15) => `<rect x="31.2" y="${y}" width="1.6" height="${56 - y}" rx=".8" fill="${fill}"/>`

const emblem = (crown: string, stripe: string, peak: string) => `<g transform="translate(5 17) scale(0.26)"><path d="M3 116 C-3.5 88.8 3 60.8 3 60.8 C9.7 32.7 29 3.7 79.7 0.2 C80.4 0.1 136.2 -4.7 162.3 42.3 C138 47 103 64 68.9 106.9 C48 110 22 113.5 3 116Z" fill="${crown}"/><path d="M43.5 9.9 C34.9 14 28 19.1 22.5 25 C26.9 22.6 35.7 19 44.9 22.3 C57.8 26.9 71.3 45 74.1 99.1 C82 90 90.1 82.3 97.9 75.8 C95.1 36.2 81.5 19.7 68.6 13.2 C56.1 6.8 44.3 9.7 43.5 9.9Z" fill="${stripe}"/><path d="M74 106.8 C110 60 150 46 163 44.2 C196 39.6 203.6 51.6 204.9 55 C209.3 73 181 98.5 180.6 98.8 C150 108 110 107 74 106.8Z" fill="${peak}"/></g>`

// Gloves: thumb + four fingers + palm; `w` is the finger width (bulk)
const fingers = (w: number, top: number, fill: string) => {
  const xs = [21, 21 + w + 1, 21 + 2 * (w + 1), 21 + 3 * (w + 1)]
  const tops = [top + 4, top, top + 1, top + 6]
  return xs.map((x, i) => `<rect x="${x}" y="${tops[i]}" width="${w}" height="${34 - tops[i]}" rx="${w / 2}" fill="${fill}"/>`).join('')
}
const palm = (w: number, fill: string) => `<path d="M13 22 C11 19 13 16 16 17 L24 27 L22 33 Z" fill="${fill}"/><path d="M21 28 h${4 * w + 3} v14 c0 6 -5 9 -${2 * w + 1.5} 9 c-${2 * w - 3} 0 -${2 * w + 1.5} -3 -${2 * w + 1.5} -9 z" fill="${fill}"/>`

// Shoes (side view, toe right): bare foot shape, then a shaft for overshoes
const shoeFoot = 'M8 46 L8 34 C8 30 11 28 15 28 L27 28 C35 30 45 33 52 36 C57 38 59 41 59 44 L59 46 Z'
const sole = `<rect x="7" y="46" width="53" height="4" rx="2" fill="${S}"/><rect x="30" y="50" width="10" height="2.5" rx="1" fill="${D}"/>`
const shaft = (top: number, x0 = 9, x1 = 26) => `M${x0} ${top} L${x1} ${top} L${x1 + 1} 30 C35 31 45 33 52 36 C57 38 59 41 59 44 L59 46 L8 46 L8 ${top + 8} C8 ${top + 4} ${x0 - 0.5} ${top + 1} ${x0} ${top} Z`

// Warmers: slightly curved tubes with a dotted silicone gripper
const tube = (x: number, top: number, bottom: number, wTop: number, wBot: number, bend: number) =>
  `M${x} ${top} h${wTop} Q${x + wTop + bend} ${(top + bottom) / 2} ${x + wTop - (wTop - wBot) / 2} ${bottom} h-${wBot} Q${x + bend} ${(top + bottom) / 2} ${x} ${top} Z`
const gripper = (x: number, y: number, w: number) =>
  Array.from({ length: Math.floor(w / 3) }, (_, i) => `<circle cx="${x + 1.5 + i * 3}" cy="${y}" r=".9" fill="${O}"/>`).join('')

export const KIT_ICONS = {
  // ── Head ──
  cap: emblem(O, K, K),
  lightcap: emblem(L, O, K),
  skullcap: `<path d="M10 42 C10 24 20 14 32 14 C44 14 54 24 54 42 C47 38 17 38 10 42 Z" fill="${K}"/><path d="M30 14.2 C31.3 14 32.7 14 34 14.2 L34 38.3 L30 38.3 Z" fill="${O}"/><path d="M10 42 C17 38 47 38 54 42 L54 46 C47 42 17 42 10 46 Z" fill="${D}"/>`,
  helmet: `<path d="M5 40 C5 26 15 16 30 15 C45 14 55 22 59 33 C60 37 58 39 54 39.5 L8 42 C6 42 5 41 5 40 Z" fill="${O}"/><path d="M16 25 C20 21 25 19 29 19 L26 27 C22 28 19 29 15 31 Z M33 19 C38 19 43 21 47 24 L42 30 C39 28 35 27 31 27 Z M50 26 C52 28 54 30 55 32 L49 34 C48 32 47 31 46 30 Z" fill="${C}"/><path d="M6 39 L57 37 L57 40 L6 42.5 Z" fill="${K}"/><path d="M15 42 L24 54 L33 41 L29.5 41 L24 49 L18.5 42 Z" fill="${K}"/>`,

  // ── Upper body ──
  jersey: `<path d="${shortSleeves}" fill="${O}"/><path d="${torso}" fill="${O}"/><path d="${sleeveBands}" fill="${K}"/><path d="${lowCollar}" fill="${K}"/>${zip(C)}`,
  lightjersey: `<path d="${shortSleeves}" fill="${L}"/><path d="${torso}" fill="${L}"/><path d="${sleeveBands}" fill="${O}"/><path d="${lowCollar}" fill="${O}"/>${zip(K)}<path d="M21 24 v26 M43 24 v26" stroke="${C}" stroke-width="3" stroke-linecap="round" stroke-dasharray=".1 3.2"/>`,
  longsleeve: `<path d="${longSleeves}" fill="${O}"/><path d="${torso}" fill="${O}"/><path d="${cuffs}" fill="${K}"/><path d="${lowCollar}" fill="${K}"/>${zip(C)}`,
  winterjersey: `<path d="${longSleeves}" fill="${K}"/><path d="${torso}" fill="${K}"/><path d="${cuffs}" fill="${O}"/><path d="${highCollar}" fill="${K}"/><path d="M25 5 L39 5 L39.4 7.5 L24.6 7.5 Z" fill="${O}"/>${zip(O, 7)}`,
  baselayer: `<path d="M23 9 Q32 15 41 9 L45 12 Q42 18 44 26 L45 55 Q32 58 19 55 L20 26 Q22 18 19 12 Z" fill="${L}"/><path d="M26 10 Q32 14 38 10" stroke="${C}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 22 h16 M24 28 h16 M24 34 h16 M24 40 h16 M24 46 h16" stroke="${C}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray=".1 3.4"/>`,
  thermalbase: `<path d="${longSleeves}" fill="${L}"/><path d="M22 10 Q32 15 42 10 L45 12 L45 55 Q32 58 19 55 L19 12 Z" fill="${L}"/><path d="M26 11 Q32 15 38 11" stroke="${C}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M22 24 h20 M22 30 h20 M22 36 h20 M22 42 h20 M22 48 h20 M26 18 v34 M32 18 v34 M38 18 v34" stroke="${O}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/>`,
  gilet: `<path d="M23 9 Q32 15 41 9 L46 12 Q42 18 45 26 L45 55 Q32 58 19 55 L19 26 Q22 18 18 12 Z" fill="${O}"/><path d="M19 30 Q20 42 19 55 Q22 56 24 56 L24 31 Z M45 30 Q44 42 45 55 Q42 56 40 56 L40 31 Z" fill="${K}"/><path d="M25 5 L39 5 L40 12 Q32 16 24 12 Z" fill="${O}"/><path d="M25 5 L39 5 L39.4 7.5 L24.6 7.5 Z" fill="${K}"/>${zip(K, 7)}`,
  rainjacket: `<path d="${longSleeves}" fill="${L}"/><path d="${torso}" fill="${L}"/><path d="${dropTail}" fill="${D}"/><path d="${highCollar}" fill="${L}"/><path d="M25 5 L39 5 L39.4 7.5 L24.6 7.5 Z" fill="${C}"/>${zip(K, 7)}<path d="M19 13 L19 52 M45 13 L45 52" stroke="${C}" stroke-width="1.4"/>`,
  packable: `<path d="${longSleeves}" fill="${L}"/><path d="${torso}" fill="${L}"/><path d="${lowCollar}" fill="${C}"/>${zip(O)}<rect x="27" y="40" width="10" height="7" rx="1.5" fill="${C}"/>`,
  insulated: `<path d="${longSleeves}" fill="${O}"/><path d="M21 10 Q32 16 43 10 L46 12 L46 56 Q32 59 18 56 L18 12 Z" fill="${O}"/><path d="M19 22 Q32 25 45 22 M19 32 Q32 35 45 32 M19 42 Q32 45 45 42 M8 27 L16 30 M6.5 36 L14.5 38.5" stroke="${K}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".6"/><path d="${cuffs}" fill="${K}"/><path d="${highCollar}" fill="${O}"/><path d="M25 5 L39 5 L39.4 7.5 L24.6 7.5 Z" fill="${K}"/>${zip(K, 7)}`,
  armwarmers: `<path d="${tube(13, 6, 58, 12, 7, 1.5)} ${tube(37, 6, 58, 12, 7, 1.5)}" fill="${K}"/>${gripper(13, 9, 12)}${gripper(37, 9, 12)}`,

  // ── Hands ──
  lightgloves: `${fingers(5, 9, K)}${palm(5, K)}<rect x="22" y="44" width="21" height="15" rx="3" fill="${K}"/><rect x="22" y="56" width="21" height="2" rx="1" fill="${D}"/>`,
  wintergloves: `${fingers(6.3, 9, K)}${palm(6.3, K)}<path d="M18 44 h32 l1 15 h-34 z" fill="${K}"/><rect x="17" y="56" width="34" height="4" rx="2" fill="${C}"/><rect x="40" y="46" width="9" height="6" rx="2" fill="${O}"/>`,
  wpgloves: `${fingers(6.3, 9, K)}${palm(6.3, K)}<path d="M18 44 h32 l1 15 h-34 z" fill="${O}"/><rect x="39" y="46.5" width="9" height="7" rx="2" fill="${K}"/><path d="M23 30 h22" stroke="${D}" stroke-width="1.6" stroke-linecap="round"/>`,
  fingerless: `<path d="M13 30 C11 27 13 24 16 25 L24 33 L22 38 Z" fill="${K}"/><rect x="21" y="23" width="6" height="11" rx="2" fill="${K}"/><rect x="28" y="20" width="6" height="14" rx="2" fill="${K}"/><rect x="35" y="21" width="6" height="13" rx="2" fill="${K}"/><rect x="42" y="24" width="5.5" height="10" rx="2" fill="${K}"/><path d="M21 30 h26.5 v12 c0 6 -5 9 -13 9 c-8 0 -13 -3 -13 -9 z" fill="${C2}"/><path d="M24 34 h20 M24 38 h20 M25 42 h18" stroke="${C}" stroke-width="2" stroke-linecap="round" stroke-dasharray=".1 3"/><rect x="20" y="46" width="28" height="8" rx="3" fill="${K}"/><rect x="38" y="47.5" width="8" height="5" rx="1.5" fill="${O}"/>`,

  // ── Legs ──
  bibshorts: `<path d="M19 5 h6 l4 23 h-6 z M45 5 h-6 l-4 23 h6 z" fill="${C}"/><path d="M17 27 h30 l2 22 h-14 l-3 -10 l-3 10 h-14 z" fill="${K}"/><path d="M15 46 h14 v3 h-14 z M35 46 h14 v3 h-14 z" fill="${O}"/>`,
  tights: `<path d="M19 3 h6 l4 21 h-6 z M45 3 h-6 l-4 21 h6 z" fill="${C}"/><path d="M17 23 h30 l1 38 h-11 l-5 -24 l-5 24 h-11 z" fill="${K}"/><path d="M16 58 h11 v3 h-11 z M37 58 h11 v3 h-11 z" fill="${O}"/>`,
  thermaltights: `<path d="M21 3 h4 l1 8 h-4 z M43 3 h-4 l-1 8 h4 z" fill="${K}"/><path d="M19 10 h26 l2 13 h-30 z" fill="${K}"/><path d="M17 23 h30 l1 38 h-11 l-5 -24 l-5 24 h-11 z" fill="${K}"/><path d="M20.5 52 v8 M43.5 52 v8" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/><path d="M22 14 h20" stroke="${D}" stroke-width="1.4" stroke-linecap="round"/>`,
  kneewarmers: `<path d="${tube(12, 14, 50, 15, 11, 2)} ${tube(36, 14, 50, 15, 11, 2)}" fill="${K}"/>${gripper(12, 17, 15)}${gripper(36, 17, 15)}<ellipse cx="20" cy="33" rx="4" ry="5" fill="${D}"/><ellipse cx="44" cy="33" rx="4" ry="5" fill="${D}"/>`,
  legwarmers: `<path d="${tube(11, 3, 61, 15, 8, 2.5)} ${tube(36, 3, 61, 15, 8, 2.5)}" fill="${K}"/>${gripper(11, 6, 15)}${gripper(36, 6, 15)}<ellipse cx="19.5" cy="27" rx="3.5" ry="4.5" fill="${D}"/><ellipse cx="44.5" cy="27" rx="3.5" ry="4.5" fill="${D}"/>`,

  // ── Feet ──
  socks: `<path d="M22 8 h16 v28 l11 8 c6 4 4 13 -3 13 h-15 c-6 0 -9 -4 -9 -10 z" fill="${L}"/><path d="M22 8 h16 v3 h-16 z" fill="${C}"/><path d="M22 44 c0 7 3 13 9 13 h2 c-4 -3 -5 -8 -4 -13 z" fill="${O}"/><path d="M43 41 l6 3 c6 4 4 13 -3 13 h-2 c4 -4 3 -11 -1 -16 z" fill="${O}"/>`,
  thermalsocks: `<path d="M22 3 h16 v33 l11 8 c6 4 4 13 -3 13 h-15 c-6 0 -9 -4 -9 -10 z" fill="${K}"/><path d="M22 3 h16 v6 h-16 z" fill="${O}"/><path d="M25 13 v20 M28.5 13 v20 M32 13 v20 M35.5 13 v20" stroke="${D}" stroke-width="1.3" stroke-linecap="round"/>`,
  toecovers: `<path d="${shoeFoot}" fill="${S}"/><path d="M14 28 L26 28 L24 22 L16 22 Z" fill="${S}"/><path d="M35 30.5 C42 32.3 47.5 34 52 36 C57 38 59 41 59 44 L59 46 L35 46 Z" fill="${K}"/>${sole}`,
  rainovershoes: `<path d="${shaft(22)}" fill="${S}" opacity=".85"/><path d="M9.5 22 L26 22 L26.3 24 L9 24 Z" fill="${K}"/>${sole}`,
  thermalovershoes: `<path d="${shaft(8)}" fill="${K}"/><rect x="10.5" y="11" width="1.6" height="33" rx=".8" fill="${D}"/>${sole}`,
  wpovershoes: `<path d="${shaft(8)}" fill="${K}"/><path d="M26.5 9 L27.5 30 C35 31 45 33 52 36" stroke="${O}" stroke-width="1.5" fill="none" stroke-linecap="round"/><rect x="10.5" y="11" width="1.6" height="33" rx=".8" fill="${C}"/>${sole}`,
  wpwinterovershoes: `<path d="${shaft(6, 7, 28)}" fill="${K}"/><rect x="7" y="30" width="5" height="12" rx="2" fill="${O}"/><rect x="9" y="9" width="1.8" height="19" rx=".9" fill="${C}"/><path d="M7 6 h21 v4 h-21 z" fill="${D}"/>${sole}`,
} as const

export type KitIcon = keyof typeof KIT_ICONS

/** Every item name the engine outputs → its illustration (order matters: specific before general) */
const RULES: [RegExp, KitIcon][] = [
  [/skull cap/i, 'skullcap'],
  [/light cap/i, 'lightcap'],
  [/cap/i, 'cap'],
  [/helmet/i, 'helmet'],
  [/insulated/i, 'insulated'],
  [/packable/i, 'packable'],
  [/rain jacket/i, 'rainjacket'],
  [/gilet/i, 'gilet'],
  [/thermal.*base layer/i, 'thermalbase'],
  [/base layer/i, 'baselayer'],
  [/winter jersey|softshell/i, 'winterjersey'],
  [/long-sleeve/i, 'longsleeve'],
  [/lightweight/i, 'lightjersey'],
  [/jersey/i, 'jersey'],
  [/arm warmers/i, 'armwarmers'],
  [/knee warmers/i, 'kneewarmers'],
  [/leg warmers/i, 'legwarmers'],
  [/bib shorts/i, 'bibshorts'],
  [/thermal bib tights/i, 'thermaltights'],
  [/bib tights/i, 'tights'],
  [/fingerless|no gloves/i, 'fingerless'],
  [/waterproof winter gloves/i, 'wpgloves'],
  [/winter gloves/i, 'wintergloves'],
  [/gloves/i, 'lightgloves'],
  [/toe covers/i, 'toecovers'],
  [/rain overshoes/i, 'rainovershoes'],
  [/waterproof winter overshoes/i, 'wpwinterovershoes'],
  [/waterproof overshoes/i, 'wpovershoes'],
  [/overshoes/i, 'thermalovershoes'],
  [/thermal socks/i, 'thermalsocks'],
  [/socks/i, 'socks'],
]

export function kitIconFor(name: string): KitIcon | null {
  return RULES.find(([re]) => re.test(name))?.[1] ?? null
}

export function kitIconSvg(icon: KitIcon, size = 52): string {
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" focusable="false">${KIT_ICONS[icon]}</svg>`
}
