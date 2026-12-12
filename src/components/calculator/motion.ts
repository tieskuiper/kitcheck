import { useLayoutEffect, useRef, type RefObject } from 'react'
import type { gsap as Gsap } from 'gsap'

// ── Motion for the kit result (GSAP) ──────────────────────────────────────────
// Motion here has one job: show what changed. Short (≤ 0.35s), transform/opacity only, and
// nothing at all for visitors who ask for reduced motion.
//   first result   → the card rises 8px into view, the kit follows in a quick stagger
//   kit changes    → only items (and notes) that are new fade in; unchanged ones stay still
//   number changes → the feels-like number counts to its new value
// Elements opt in with data-motion="<stable key>"; the card itself with data-motion-panel.
// A new change interrupts the running one: the previous animation jumps to its end state first.

// GSAP loads while the browser is idle after page load, so it costs nothing up front.
// Until it has arrived, results simply appear without motion (no flash, nothing hidden).
let gsap: typeof Gsap | null = null
if (typeof window !== 'undefined') {
  const load = () => import('gsap').then(m => { gsap = m.gsap })
  'requestIdleCallback' in window ? requestIdleCallback(load, { timeout: 3000 }) : setTimeout(load, 1500)
}

const EASE = 'power2.out'
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function useKitMotion(
  rootRef: RefObject<HTMLElement | null>,
  numRef: RefObject<HTMLElement | null>,
  feels: number,
  unit: string,
  /** Changes whenever the result does (item names, notes, number, unit); unrelated re-renders don't animate */
  signature: string,
) {
  const seen = useRef<Set<string> | null>(null)
  const prev = useRef({ feels, unit })

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-motion]'))
    const keys = new Set(items.map(el => el.dataset.motion!))
    const first = seen.current === null
    const before = seen.current
    const last = prev.current
    seen.current = keys
    prev.current = { feels, unit }
    if (reducedMotion() || !gsap) return
    const g = gsap

    const ctx = g.context(() => {
      if (first) {
        g.from('[data-motion-panel]', { autoAlpha: 0, y: 8, duration: 0.35, ease: EASE, clearProps: 'all' })
        g.from(items, { autoAlpha: 0, y: 6, duration: 0.3, ease: EASE, stagger: { amount: 0.25 }, delay: 0.08, clearProps: 'all' })
        return
      }
      const added = items.filter(el => !before!.has(el.dataset.motion!))
      if (added.length) {
        g.from(added, { autoAlpha: 0, scale: 0.96, duration: 0.3, ease: EASE, stagger: 0.03, clearProps: 'all' })
      }
      // Count the number only for a real change, not when switching °C/°F
      const text = numRef.current?.firstChild
      if (text) text.nodeValue = String(feels)
      if (text && last.unit === unit && last.feels !== feels) {
        const counter = { v: last.feels }
        text.nodeValue = String(last.feels)
        g.to(counter, {
          v: feels, duration: 0.35, ease: EASE, snap: { v: 1 },
          onUpdate: () => { text.nodeValue = String(counter.v) },
        })
      }
    }, root)
    // Next change (or unmount): finish this one at its end state before the next starts
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])
}
