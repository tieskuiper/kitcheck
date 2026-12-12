// ── °C/°F on content pages ────────────────────────────────────────────────────
// The HTML is written in °C first (that is what search engines read). When the visitor picks °F
// (header switch, saved choice or a US timezone, lib/units), this rewrites the visible temperatures
// in <main> and the aria-labels that name them; switching back restores the original text.
// Rules, in order, per text node:
//   - a node that already gives both ("59°F is 15°C") is left alone
//   - a pair "8°C (46°F)", "8–12°C (46–54°F)", "8 to 11°C (46–52°F)" swaps round: "46°F (8°C)"
//   - a difference "4–8°C warmer" converts as a difference: "7–14°F warmer"
//   - any other "N°C" or "A–B°C" / "A to B°C" converts: "From 46 to 52°F"
//   - a node that is only "50°F" or "(50°F)" (the second line under a temperature) becomes °C
// Skipped: React islands (the calculator and the chart do their own units) and [data-unit-skip].
import { preferredUnit, type Unit } from './units'

const toF = (c: number) => Math.round(c * 9 / 5 + 32)
const toC = (f: number) => Math.round((f - 32) * 5 / 9)
const N = '-?\\d+'
const SEP = '\\s?(?:–|to)\\s?'
const RANGE = `(${N})(?:(${SEP})(${N}))?`

const PAIR = new RegExp(`${RANGE}°C\\s?\\((${N})(?:°F)?(?:(${SEP})(${N}))?°F\\)`, 'g')
const DELTA = new RegExp(`${RANGE}°C(?=\\s+(?:warmer|colder|cooler|higher|lower)\\b)`, 'g')
const LONE = new RegExp(`${RANGE}°C`, 'g')
const KEEP = '°\u0000C'
const ONLY_F = new RegExp(`^(\\s*\\(?)(${N})°F(\\)?\\s*)$`)

const range = (a: string, sep: string | undefined, b: string | undefined, f: (n: number) => number, unit: string) =>
  `${f(+a)}${sep && b !== undefined ? sep + f(+b) : ''}°${unit}`

export function toFahrenheitText(s: string): string {
  if (!s.includes('°')) return s
  if (/°F is -?\d+°C/.test(s)) return s
  const only = s.match(ONLY_F)
  if (only) return `${only[1]}${toC(+only[2])}°C${only[3]}`
  return s
    // The °C kept in a swapped pair is marked (KEEP) so the later rules don't convert it again
    .replace(PAIR, (_m, c1, cs, c2, f1, fs, f2) =>
      `${f1}${f2 !== undefined ? (cs ?? fs) + f2 : ''}°F (${c1}${c2 !== undefined ? (fs ?? cs) + c2 : ''}${KEEP})`)
    .replace(DELTA, (_m, a, sep, b) => range(a, sep, b, (n) => Math.round(n * 1.8), 'F'))
    .replace(LONE, (_m, a, sep, b) => range(a, sep, b, toF, 'F'))
    .replaceAll(KEEP, '°C')
}

const main = document.querySelector('main')
const texts = new Map<Text, string>()
const labels = new Map<Element, string>()

if (main) {
  const skip = (el: Element | null) => !!el?.closest('astro-island, script, style, [data-unit-skip]')
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue?.includes('°') && !skip(n.parentElement) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
  })
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.set(n as Text, n.nodeValue!)
  main.querySelectorAll('[aria-label*="°C"]').forEach((el) => { if (!skip(el)) labels.set(el, el.getAttribute('aria-label')!) })
}

let current: Unit = 'C'
function apply(unit: Unit) {
  if (unit === current) return
  current = unit
  texts.forEach((orig, node) => { node.nodeValue = unit === 'F' ? toFahrenheitText(orig) : orig })
  labels.forEach((orig, el) => el.setAttribute('aria-label', unit === 'F' ? toFahrenheitText(orig) : orig))
}

apply(preferredUnit())
window.addEventListener('kitcheck:unit', (e) => apply((e as CustomEvent<{ unit: Unit }>).detail.unit))
