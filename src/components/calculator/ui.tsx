import type { ReactNode } from 'react'

// ── Shared primitives ─────────────────────────────────────────────────────────
export function Label({ text }: { text: string }) {
  return (
    <p className="kc-label text-stone mb-2">{text}</p>
  )
}

export function Card({ children }: { children: ReactNode }) {
  return (
    <div className="bg-paper rounded-card p-4 sm:p-[22px]">
      {children}
    </div>
  )
}
