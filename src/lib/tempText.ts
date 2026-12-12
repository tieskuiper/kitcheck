// Rewrites °C temperatures in a piece of text to °F (the rules are listed in unit-text.ts).
// Pure, so it can be unit-tested; unit-text.ts applies it to the page.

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
