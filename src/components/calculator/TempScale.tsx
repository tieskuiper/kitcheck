import { TEMP_BANDS, tempBandIndex } from '../../lib/tempBand'
import { toF, type Unit } from './format'

// Brand §4/§7: the seven temperature bands (data colours only), current band outlined in ink,
// each band labelled with the guide temperature it stands for. The outline is one element that
// glides to the current band when the temperature changes (CSS transition, see .kc-scale-mark).
export default function TempScale({ feelsLikeC, unit }: { feelsLikeC: number; unit: Unit }) {
  const current = tempBandIndex(feelsLikeC)
  return (
    <div className="mt-5" aria-hidden="true">
      <div className="relative">
        <div className="kc-scale">
          {TEMP_BANDS.map(b => <span key={b.key} style={{ background: b.color }} />)}
        </div>
        <span className="kc-scale-mark" style={{ transform: `translateX(calc(${current} * (100% + 2px)))` }} />
      </div>
      <div className="grid grid-cols-7 mt-2 kc-num text-[11px] text-stone text-center">
        {TEMP_BANDS.map((b, i) => (
          <span key={b.key} className={i === current ? 'text-ink font-semibold' : ''}>{unit === 'F' ? toF(b.guideC) : b.guideC}°</span>
        ))}
      </div>
    </div>
  )
}
