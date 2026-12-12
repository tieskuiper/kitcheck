// ── Open/close motion for small elements (GSAP) ───────────────────────────────
// Progressive enhancement on top of native <details>: without JS, before GSAP has loaded, or with
// reduced motion, everything opens and closes instantly as before. Hover and press feedback is CSS
// (global.css, "Small-element motion"); the kit result has its own motion (calculator/motion.ts).
//   details[data-accordion] → expands and collapses smoothly (FAQ answers, the chart table)
//   details[data-menu]      → the mobile menu panel grows from the button, links follow; it also
//                             closes on Escape and on a tap outside it
// Every animation can be interrupted: clicking again mid-way reverses from where it is.
import type { gsap as Gsap } from 'gsap'

let gsap: typeof Gsap | null = null
const load = () => import('gsap').then((m) => { gsap = m.gsap })
'requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 3000 }) : setTimeout(load, 1500)

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const motion = () => (gsap && !reducedMotion() ? gsap : null)
const EASE = 'power2.out'

// ── Accordions ──
// One smooth movement each way: height and text move together, same pace open and closed.
// While closing, data-closing is set so the +/× icon turns back with the panel, not after it.
document.querySelectorAll<HTMLDetailsElement>('details[data-accordion]').forEach((d) => {
  const summary = d.querySelector('summary')
  if (!summary) return
  const body = () => Array.from(d.children).filter((el) => el !== summary)
  const closedHeight = () => { const o = d.open; d.open = false; const h = d.offsetHeight; d.open = o; return h }
  const done = (g: typeof Gsap) => { delete d.dataset.closing; g.set([d, ...body()], { clearProps: 'height,overflow,opacity,visibility' }) }

  summary.addEventListener('click', (e) => {
    const g = motion()
    if (!g) return
    e.preventDefault()
    g.killTweensOf([d, ...body()])
    const from = d.offsetHeight
    const opening = !d.open || d.dataset.closing !== undefined
    d.style.overflow = 'hidden'

    if (opening) {
      const wasClosed = !d.open
      delete d.dataset.closing
      d.open = true
      d.style.height = 'auto'
      const to = d.offsetHeight
      d.style.height = `${from}px`
      if (wasClosed) g.set(body(), { opacity: 0 })
      g.to(body(), { opacity: 1, duration: 0.3, ease: 'power1.out' })
      g.to(d, { height: to, duration: 0.3, ease: 'power2.inOut', onComplete: () => done(g) })
    } else {
      d.dataset.closing = ''
      const to = closedHeight()
      d.style.height = `${from}px`
      g.to(body(), { opacity: 0, duration: 0.24, ease: 'power1.out' })
      g.to(d, { height: to, duration: 0.3, ease: 'power2.inOut', onComplete: () => { d.open = false; done(g) } })
    }
  })
})

// ── Mobile menu ──
const menu = document.querySelector<HTMLDetailsElement>('details[data-menu]')
const panel = menu?.querySelector<HTMLElement>('nav')
if (menu && panel) {
  const summary = menu.querySelector('summary')!
  let closing = false
  const links = () => Array.from(panel.children)

  const open = (g: typeof Gsap) => {
    g.killTweensOf([panel, ...links()])
    if (!menu.open) {
      g.set(panel, { autoAlpha: 0, y: -6, scale: 0.96, transformOrigin: 'top right' })
      g.from(links(), { autoAlpha: 0, y: 4, duration: 0.2, ease: EASE, stagger: 0.03, delay: 0.05, clearProps: 'all' })
    }
    closing = false
    delete menu.dataset.closing
    menu.open = true
    g.to(panel, { autoAlpha: 1, y: 0, scale: 1, duration: 0.22, ease: EASE, clearProps: 'all' })
  }
  const close = () => {
    const g = motion()
    if (!g) { menu.open = false; return }
    g.killTweensOf([panel, ...links()])
    closing = true
    menu.dataset.closing = ''
    g.to(panel, {
      autoAlpha: 0, y: -4, scale: 0.97, transformOrigin: 'top right', duration: 0.15, ease: EASE,
      onComplete: () => { menu.open = false; closing = false; delete menu.dataset.closing; g.set(panel, { clearProps: 'all' }) },
    })
  }

  summary.addEventListener('click', (e) => {
    const g = motion()
    if (!g) return
    e.preventDefault()
    if (!menu.open || closing) open(g)
    else close()
  })
  document.addEventListener('click', (e) => { if (menu.open && !closing && !menu.contains(e.target as Node)) close() })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open && !closing) { close(); summary.focus() }
  })
}
