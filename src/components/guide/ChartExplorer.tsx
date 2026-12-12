import { useEffect, useMemo, useRef, useState } from 'react'
import { IconRainy, IconWind } from '@central-icons-react/round-outlined-radius-3-stroke-2'
import { getKitRecommendation, scoreLabel, type Intensity, type KitResult, type RiderInput } from '../../lib/kitLogic'
import { BASELINE, ZONES } from '../../lib/guideBase'
import { KIT_ROWS as ROWS, type KitRow as Row } from '../../lib/kitRows'
import { preferredUnit, saveUnit, type Unit } from '../../lib/units'
import { TEMP_BANDS } from '../../lib/tempBand'
import KitCard from '../calculator/KitCard'
import { INTENSITY_OPTIONS, CAT_LABELS, CAT_ICONS } from '../calculator/constants'

// ── Interactive temperature chart ─────────────────────────────────────────────
// Everything is computed in the browser from kitLogic, so it always matches the calculator.
// Server-rendered with the defaults (10°C, moderate), so crawlers see a full kit list too.

const MIN_C = -10
const MAX_C = 35
const STEP = 0.5
const WINDY_KMH = 35
const RAIN_PCT = 80

type Status = 'required' | 'optional' | null
interface Segment { from: number; to: number; status: Exclude<Status, null> }

const toF = (c: number) => Math.round(c * 9 / 5 + 32)
const fToC = (f: number) => (f - 32) * 5 / 9
const pct = (c: number) => ((c - MIN_C) / (MAX_C - MIN_C)) * 100
const fmt = (c: number, unit: Unit) => unit === 'F' ? `${toF(c)}°F` : `${Math.round(c)}°C`

function statusIn(kit: KitResult, row: Row): Status {
  const items = kit[row.zone].items.filter(i => row.match(i.name))
  if (!items.length) return null
  return items.some(i => !i.optional) ? 'required' : 'optional'
}

function segmentsFor(kits: { t: number; kit: KitResult }[], row: Row): Segment[] {
  const segs: Segment[] = []
  for (const { t, kit } of kits) {
    const s = statusIn(kit, row)
    const last = segs[segs.length - 1]
    if (s && last && last.status === s && Math.abs(last.to - t) < 1e-6) last.to = t + STEP
    else if (s) segs.push({ from: t, to: t + STEP, status: s })
  }
  return segs
}

export default function ChartExplorer() {
  const [unit, setUnit] = useState<Unit>('C')
  const [tempC, setTempC] = useState(10)
  const [intensity, setIntensity] = useState<Intensity>('moderate')
  const [windy, setWindy] = useState(false)
  const [rain, setRain] = useState(false)
  const plotRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setUnit(preferredUnit())
    const follow = (e: Event) => setUnit((e as CustomEvent<{ unit: Unit }>).detail.unit)
    window.addEventListener('kitcheck:unit', follow)
    return () => window.removeEventListener('kitcheck:unit', follow)
  }, [])
  // Shared with the header switch and the page text (kitcheck:unit)
  const changeUnit = (u: Unit) => { saveUnit(u); window.dispatchEvent(new CustomEvent('kitcheck:unit', { detail: { unit: u } })) }

  const input: Omit<RiderInput, 'apparentTemp'> = {
    ...BASELINE, intensity,
    windspeed: windy ? WINDY_KMH : BASELINE.windspeed,
    precipProb: rain ? RAIN_PCT : 0,
  }
  const kit = getKitRecommendation({ ...input, apparentTemp: tempC })
  const score = scoreLabel(kit.score)

  const rows = useMemo(() => {
    const kits: { t: number; kit: KitResult }[] = []
    for (let t = MIN_C; t < MAX_C; t += STEP) kits.push({ t, kit: getKitRecommendation({ ...input, apparentTemp: t }) })
    return ROWS.map(r => ({ ...r, segments: segmentsFor(kits, r) }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intensity, windy, rain])

  // Slider works in the unit on screen; state stays in °C
  const sliderMin = unit === 'F' ? toF(MIN_C) : MIN_C
  const sliderMax = unit === 'F' ? toF(MAX_C) : MAX_C
  const sliderVal = unit === 'F' ? toF(tempC) : Math.round(tempC)
  const onSlide = (v: number) => setTempC(unit === 'F' ? fToC(v) : v)

  // Fewer labels on phones; `wide` ones only show from sm up
  const ticks = (unit === 'F'
    ? [20, 30, 40, 50, 60, 70, 80, 90].map(f => ({ c: fToC(f), wide: f % 20 !== 0 }))
    : [-10, -5, 0, 5, 10, 15, 20, 25, 30, 35].map(c => ({ c, wide: c % 10 !== 0 })))

  // Click or drag on the chart to move the temperature
  const pickFromPointer = (clientX: number) => {
    const el = plotRef.current
    if (!el) return
    const { left, width } = el.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (clientX - left) / width))
    const c = MIN_C + ratio * (MAX_C - MIN_C)
    setTempC(unit === 'F' ? fToC(Math.round(toF(c))) : Math.round(c))
  }

  const toggle = (on: boolean, set: (v: boolean) => void, label: string, Icon: typeof IconWind) => (
    <button type="button" aria-pressed={on} onClick={() => set(!on)}
      className={`flex items-center gap-2 px-4 min-h-10 rounded-full font-sans text-[14px] font-medium cursor-pointer transition-colors ${on ? 'bg-ink text-chalk' : 'bg-chalk text-ink hover:bg-mist'}`}>
      <Icon size={16} />{label}
    </button>
  )

  return (
    <div className="flex flex-col gap-10 md:gap-14">

      {/* ── Kit finder ── */}
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 md:gap-7 items-start">
        <div className="bg-paper rounded-card p-5 sm:p-7 md:sticky md:top-[88px]">
          <div className="flex items-start justify-between gap-4 mb-5">
            <div>
              <p className="kc-label text-stone mb-1">Feels like</p>
              <p className="kc-num-xl text-ink">{fmt(tempC, unit)}</p>
              <p className="text-sm text-stone mt-1.5 tabular-nums">{unit === 'F' ? `${Math.round(tempC)}°C` : `${toF(tempC)}°F`}</p>
            </div>
            <div className="kc-seg bg-chalk!" role="group" aria-label="Temperature unit">
              {(['C', 'F'] as const).map(u => (
                <button key={u} type="button" aria-pressed={unit === u} onClick={() => changeUnit(u)}
                  >°{u}</button>
              ))}
            </div>
          </div>

          <input type="range" min={sliderMin} max={sliderMax} step={1} value={sliderVal}
            aria-label="Feels-like temperature" onChange={e => onSlide(Number(e.target.value))} />
          <div className="flex justify-between mt-1.5 font-sans text-[11px] text-stone tabular-nums">
            <span>{fmt(MIN_C, unit)}</span><span>{fmt(MAX_C, unit)}</span>
          </div>

          <p className="kc-label text-stone mt-6 mb-2">Effort</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-1 p-1 rounded-card bg-chalk">
            {INTENSITY_OPTIONS.map(o => (
              <button key={o.value} type="button" aria-pressed={intensity === o.value} onClick={() => setIntensity(o.value)}
                className={`flex items-center gap-2 px-3 min-h-10 rounded-[12px] cursor-pointer text-left transition-colors ${intensity === o.value ? 'bg-paper' : 'bg-transparent hover:bg-paper/50'}`}>
                {o.icon(intensity === o.value)}
                <span className="font-sans text-[14px] font-semibold text-ink">{o.label}</span>
              </button>
            ))}
          </div>

          <p className="kc-label text-stone mt-6 mb-2">Conditions</p>
          <div className="flex flex-wrap gap-1.5">
            {toggle(windy, setWindy, unit === 'F' ? `Windy (${Math.round(WINDY_KMH * 0.621)} mph)` : `Windy (${WINDY_KMH} km/h)`, IconWind)}
            {toggle(rain, setRain, 'Rain likely', IconRainy)}
          </div>
        </div>

        <KitCard kitResult={kit} score={score} unit={unit} />
      </div>

      {/* ── Range chart ── */}
      <div>
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div className="max-w-xl">
            <h2 className="font-display text-h2 text-ink">When each piece of kit comes in</h2>
            <p className="text-stone leading-relaxed mt-2">
              Every bar is the temperature range where you need it, for the effort and conditions above. Click the chart to jump to a temperature.
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-stone">
            <span className="flex items-center gap-1.5"><span className="inline-block w-5 h-2.5 rounded-full bg-ink" />Recommended</span>
            <span className="flex items-center gap-1.5"><span className="inline-block w-5 h-2.5 rounded-full bar-optional" />Optional</span>
          </div>
        </div>

        <div className="bg-paper rounded-card p-4 sm:p-6 select-none">
          {/* Axis */}
          <div className="grid grid-cols-[96px_1fr] sm:grid-cols-[180px_1fr] gap-3 mb-2">
            <span />
            <div className="relative h-7">
              {/* The temperature bands along the axis (lib/tempBand), next to the numbers */}
              <div className="absolute inset-x-0 bottom-0 h-1.5" aria-hidden="true">
                {TEMP_BANDS.map(b => {
                  const from = Math.max(MIN_C, b.fromC - 0.5), to = Math.min(MAX_C, b.toC + 0.5)
                  return to > from && <span key={b.key} className="absolute inset-y-0 rounded-[2px]"
                    style={{ left: `calc(${pct(from)}% + 1px)`, width: `calc(${pct(to) - pct(from)}% - 2px)`, background: b.color }} />
                })}
              </div>
              {ticks.map(t => (
                <span key={t.c} className={`absolute -translate-x-1/2 font-sans text-[10px] sm:text-[11px] font-semibold text-stone tabular-nums ${t.wide ? 'max-sm:hidden' : ''}`}
                  style={{ left: `${pct(t.c)}%` }}>{fmt(t.c, unit)}</span>
              ))}
            </div>
          </div>

          {ZONES.map(zone => {
            const zoneRows = rows.filter(r => r.zone === zone)
            const Icon = CAT_ICONS[zone]
            return (
              <div key={zone} className="border-t border-mist first-of-type:border-t-0 py-2">
                <div className="flex items-center gap-1.5 py-1.5 text-stone">
                  <Icon size={13} />
                  <span className="kc-label text-inherit">{CAT_LABELS[zone]}</span>
                </div>
                {zoneRows.map(r => (
                  <div key={r.label} className="grid grid-cols-[96px_1fr] sm:grid-cols-[180px_1fr] gap-3 items-center py-[5px]">
                    {r.href
                      ? <a href={r.href} className="text-[11px] sm:text-[13px] text-ink kc-hover-line leading-tight">{r.label}</a>
                      : <span className="text-[11px] sm:text-[13px] text-ink leading-tight">{r.label}</span>}
                    <div className="relative h-3.5 rounded-full bg-chalk cursor-pointer"
                      ref={zone === 'head' ? plotRef : undefined}
                      onPointerDown={e => pickFromPointer(e.clientX)}
                      onPointerMove={e => { if (e.buttons === 1) pickFromPointer(e.clientX) }}>
                      {r.segments.map((s, i) => (
                        <span key={i} title={`${r.label}: ${s.status} from ${fmt(s.from, unit)} to ${fmt(s.to, unit)}`}
                          className={`absolute inset-y-0 rounded-full transition-colors duration-300 ${s.status === 'required' ? 'bg-ink' : 'bar-optional'}`}
                          style={{ left: `${pct(s.from)}%`, width: `${pct(s.to) - pct(s.from)}%` }} />
                      ))}
                      <span aria-hidden="true" className="absolute -inset-y-1.5 w-[3px] -translate-x-1/2 bg-signal rounded-full pointer-events-none"
                        style={{ left: `${pct(tempC)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
