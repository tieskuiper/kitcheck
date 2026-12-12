import { toF, type Unit } from './format'

// Brand §4: six flat temperature bands (data colours only), current band outlined in ink.
const BANDS = [
  { to: -2, color: 'var(--color-temp-freezing)' },
  { to: 4, color: 'var(--color-temp-cold)' },
  { to: 9, color: 'var(--color-temp-cool)' },
  { to: 14, color: 'var(--color-temp-mild)' },
  { to: 20, color: 'var(--color-temp-warm)' },
  { to: Infinity, color: 'var(--color-temp-hot)' },
]

export default function TempScale({ feelsLikeC, unit }: { feelsLikeC: number; unit: Unit }) {
  const current = BANDS.findIndex(b => feelsLikeC < b.to)
  const label = (c: number) => `${unit === 'F' ? toF(c) : c}°`
  return (
    <div className="mt-5" aria-hidden="true">
      <div className="grid grid-cols-6 gap-[3px]">
        {BANDS.map((b, i) => (
          <span key={i} style={{ background: b.color }}
            className={`h-2.5 rounded-full ${i === current ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : ''}`} />
        ))}
      </div>
      <div className="grid grid-cols-6 mt-1.5 kc-num text-[10px] text-stone">
        {BANDS.map((b, i) => (
          <span key={i} className="text-right -mr-1.5">{i < BANDS.length - 1 ? label(b.to) : ''}</span>
        ))}
      </div>
    </div>
  )
}
