import type { getDayLabels } from '../../lib/openmeteo'

// ── Day tabs ──────────────────────────────────────────────────────────────────
export default function DayTabs({ days, selected, onChange }: {
  days: ReturnType<typeof getDayLabels>; selected: number; onChange: (i: number) => void
}) {
  return (
    <div className="flex gap-1 p-1 rounded-card bg-chalk overflow-x-auto mb-4 scrollbar-hide">
      {days.map(d => {
        const active = d.index === selected
        return (
          <button key={d.index} onClick={() => onChange(d.index)}
            aria-pressed={active}
            className={`shrink-0 flex flex-col items-center px-[14px] py-[8px] min-h-11 rounded-[12px] cursor-pointer font-sans text-[13px] font-semibold transition-colors min-w-[64px] ${active ? 'bg-paper text-ink' : 'bg-transparent text-ink/70 hover:bg-paper/50'}`}>
            <span>{d.label}</span>
            <span className="text-[11px] font-normal opacity-80 mt-0.5">{d.date}</span>
          </button>
        )
      })}
    </div>
  )
}
