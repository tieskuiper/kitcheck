// Checks the kit illustrations in brand/kit-icons/ against the icon list in
// src/components/calculator/kitIcons.ts. Run: pnpm icons:check
// - every icon has a final and a work SVG, and there are no stray files
// - final files are safe to inline next to each other on one page: a 64x64 viewBox,
//   no <style>/classes (they would leak between icons), no scripts, images or external links
import { readFileSync, readdirSync } from 'node:fs'

const src = readFileSync('src/components/calculator/kitIcons.ts', 'utf8')
const list = src.match(/KIT_ICON_NAMES = \[([\s\S]*?)\] as const/)
if (!list) throw new Error('KIT_ICON_NAMES not found in kitIcons.ts')
const names = [...list[1].matchAll(/'([a-z0-9-]+)'/g)].map((m) => m[1])
const rules = [...src.matchAll(/, '([a-z0-9-]+)'\]/g)].map((m) => m[1])

const errors = []
for (const r of rules) if (!names.includes(r)) errors.push(`RULES uses "${r}", which is not in KIT_ICON_NAMES`)

for (const kind of ['final', 'work']) {
  const dir = `brand/kit-icons/${kind}`
  const files = readdirSync(dir).filter((f) => f.endsWith('.svg')).map((f) => f.replace(/\.svg$/, ''))
  for (const n of names) if (!files.includes(n)) errors.push(`${dir}/${n}.svg is missing`)
  for (const f of files) if (!names.includes(f)) errors.push(`${dir}/${f}.svg is not in KIT_ICON_NAMES (add it there or remove the file)`)
  if (kind !== 'final') continue
  for (const n of names.filter((n) => files.includes(n))) {
    const svg = readFileSync(`${dir}/${n}.svg`, 'utf8')
    const root = svg.match(/<svg\b[^>]*>/)?.[0] ?? ''
    if (!/viewBox="0 0 64 64"/.test(root)) errors.push(`${n}.svg: root needs viewBox="0 0 64 64"`)
    if (/<style|\bclass=/.test(svg)) errors.push(`${n}.svg: uses <style>/classes; export with presentation attributes`)
    if (/<script|<image|<foreignObject|href="(?!#)/.test(svg)) errors.push(`${n}.svg: contains a script, image or external link`)
  }
}

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join('\n'))
  process.exit(1)
}
console.log(`✓ ${names.length} kit icons: final and work files present and valid`)
