import type { Intensity } from '../../lib/kitLogic'
import { INTENSITY_OPTIONS, WARMTH_LABELS } from './constants'
import { Card, Label } from './ui'

// ── Rider profile — intensity + warmth tendency ──────────────────────────────
export default function RiderProfile({ intensity, onIntensityChange, warmthBias, onWarmthChange }: {
  intensity: Intensity; onIntensityChange: (i: Intensity) => void
  warmthBias: number; onWarmthChange: (wb: number) => void
}) {
  return (
    <Card>
      <div className="font-sans text-[15px] font-semibold mb-4">Rider profile</div>
      <div className="mb-4">
        <Label text="Intensity" />
        <div className="grid grid-cols-2 gap-1 p-1 rounded-card bg-chalk">
          {INTENSITY_OPTIONS.map(o => (
            <button key={o.value} onClick={() => onIntensityChange(o.value)}
              aria-pressed={intensity === o.value}
              className={`flex items-center gap-2 md:gap-3 px-3 py-[10px] min-h-11 rounded-[12px] cursor-pointer text-left transition-colors ${intensity === o.value ? 'bg-paper' : 'bg-transparent hover:bg-paper/50'}`}>
              {o.icon(intensity === o.value)}
              <div>
                <div className="font-sans text-[14px] font-semibold text-ink">
                  {o.label}
                </div>
                <div className="text-[12px] text-ink/70">{o.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="flex justify-between items-baseline mb-2">
          <Label text="Warmth tendency" />
          <span className="font-sans text-[14px] font-semibold text-ink">
            {WARMTH_LABELS[warmthBias + 2]}
          </span>
        </div>
        <input type="range" min={-2} max={2} step={1} value={warmthBias}
          aria-label="Warmth tendency"
          onChange={e => onWarmthChange(Number(e.target.value))} />
        <div className="flex justify-between mt-1 font-sans text-[12px] text-stone">
          <span>Always cold</span><span>Always warm</span>
        </div>
      </div>
    </Card>
  )
}
