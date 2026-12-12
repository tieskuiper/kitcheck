import { useRef } from 'react'
import { IconCircleInfo, IconRainy, IconClock, IconMap, IconSun } from '@central-icons-react/round-outlined-radius-3-stroke-2'
import type { KitResult, ZoneItem, PhaseNote, scoreLabel } from '../../lib/kitLogic'
import { CAT_LABELS } from './constants'
import TempScale from './TempScale'
import { kitIconFor, kitIconSvg } from './kitIcons'
import type { RouteHighlights } from '../../lib/routeForecast'
import { formatNote, fmtTime, fmtWind, toF, type Unit } from './format'
import { useKitMotion } from './motion'

// ── Kit output card ───────────────────────────────────────────────────────────
// The answer is the focus: the feels-like number next to the forecast's air temperature (both named,
// so nobody reads one for the other), one line of context, the scale, then the kit as
// illustrated tiles per body zone (kitIcons). Optional items sit in their own row; notes last.
// Sentence case for the zone names ("Head & Eyes" → "Head & eyes"), brand §5
const sentence = (t: string) => t.charAt(0) + t.slice(1).toLowerCase()
const NOTE = 'mt-2 bg-chalk rounded-card py-3 px-4 flex gap-2.5 items-start text-[14px] leading-[1.5]'

export default function KitCard({ kitResult, score, unit, airTempC, highlights, startHour, routeFallback, context }: {
  kitResult: KitResult; score: ReturnType<typeof scoreLabel>; unit: Unit
  /** The forecast's air temperature at the start of the ride (°C), shown next to the feels-like number */
  airTempC?: number
  /** Calculator: "Fri 11:00–13:00 · Leiden · Moderate" as the card's label */
  context?: string
  /** GPX only: what stands out along the route */
  highlights?: RouteHighlights | null; startHour?: number
  /** GPX only: weather along the route couldn't be loaded, advice uses the start point */
  routeFallback?: boolean
}) {
  const zones = (['head', 'torso', 'hands', 'legs', 'feet'] as const).map(key => {
    const z = kitResult[key] as { items: ZoneItem[]; phaseNotes?: PhaseNote[] }
    return { key, required: z.items.filter(i => !i.optional), optional: z.items.filter(i => i.optional), phaseNotes: z.phaseNotes ?? [] }
  })
  const optional = zones.flatMap(z => z.optional)
  const feels = unit === 'F' ? toF(kitResult.feelsLikeC) : kitResult.feelsLikeC
  const air = airTempC === undefined ? null : unit === 'F' ? toF(airTempC) : Math.round(airTempC)
  // The quiet half of the verdict: what the weather adds on top of the temperature
  const accent = kitResult.rain === 'likely' ? 'rain likely' : kitResult.rain ? 'showers possible' : kitResult.heat ? 'hot ride' : null
  const tile = (item: ZoneItem) => {
    const icon = kitIconFor(item.name)
    return (
      <li key={item.name} data-motion={item.name} className="flex items-center gap-2.5 sm:gap-3 rounded-card bg-chalk p-1.5 pr-2.5 sm:p-2 sm:pr-3 min-w-0">
        <span aria-hidden="true" className="shrink-0 grid place-items-center size-11 sm:size-12 rounded-card bg-paper"
          dangerouslySetInnerHTML={{ __html: icon ? kitIconSvg(icon, 38) : '' }} />
        <span className="text-[13px] sm:text-[14px] font-medium leading-tight text-ink">{item.name}</span>
      </li>
    )
  }

  const rootRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const signature = [feels, unit, kitResult.rain, kitResult.heat, kitResult.lighterOption, routeFallback,
    ...zones.flatMap(z => [...z.required, ...z.optional].map(i => i.name))].join('|')
  useKitMotion(rootRef, numRef, feels, unit, signature)

  return (
    <div ref={rootRef}>
      <div data-motion-panel className="kc-panel p-4 sm:p-6">

        {/* ── Result header (brand §7): label → feels-like and air temperature, each named → one line → scale ── */}
        <div className="kc-label">{context ?? 'Kit recommendation'}</div>
        {/* relative on the row, not the icon: the tooltip then lines up with the card edge on phones */}
        <div className="relative mt-3 flex items-start gap-x-10 gap-y-3 flex-wrap">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[14px] text-stone leading-snug">
              <span>Feels like on the bike</span>
              <div className="group">
                <button aria-label="What 'feels like on the bike' means" className="flex items-center cursor-pointer">
                  <IconCircleInfo size={15} className="text-stone hover:text-ink transition-colors" />
                </button>
                <div className="absolute top-full left-0 mt-2 w-[280px] max-w-[calc(100vw-3rem)] bg-paper text-ink rounded-card p-3 shadow-pop kc-tip z-50 pointer-events-none">
                  <div className="kc-label mb-[6px]">Feels like on the bike</div>
                  <p className="text-[13px] leading-[1.55] m-0">
                    The forecast’s feels-like temperature, adjusted for how hard you ride, how warm you naturally run and riding into the wind. The kit is chosen for this number, not the air temperature. Your hands and feet don’t warm up as much from effort, so their kit is chosen a bit warmer.
                  </p>
                </div>
              </div>
            </div>
            <span ref={numRef} className="kc-num-xl text-ink block mt-1">{feels}<span className="kc-unit">°{unit}</span></span>
          </div>
          {air !== null && (
            <div className="min-w-0">
              <div className="text-[14px] text-stone leading-snug">Air temperature</div>
              <span className="kc-num block mt-2 text-[1.75rem] leading-none sm:text-[2rem] font-semibold text-ink">{air}<span className="kc-unit">°{unit}</span></span>
            </div>
          )}
        </div>
        <div className="mt-3 font-sans font-semibold text-[16px] leading-snug text-ink">
          {score.label} conditions{accent && <span className="font-medium text-stone">, {accent}</span>}
        </div>

        <TempScale feelsLikeC={kitResult.feelsLikeC} unit={unit} />

        {/* ── The kit: illustrated tiles per body zone ── */}
        <div className="mt-6">
          {zones.filter(z => z.required.length || z.phaseNotes.length).map(z => (
            <div key={z.key} className="grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-mist py-3">
              <div className="text-[14px] text-stone sm:pt-3.5">{sentence(CAT_LABELS[z.key])}</div>
              <div className="min-w-0">
                <ul className="grid grid-cols-2 gap-2">{z.required.map(tile)}</ul>
                {z.phaseNotes.map((pn, pi) => (
                  <div key={pi} className="mt-2 flex items-center gap-2 text-[13px] text-stone">
                    <IconClock size={13} className="shrink-0" />
                    {formatNote(pn, unit)}
                  </div>
                ))}
              </div>
            </div>
          ))}
          {optional.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-[96px_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-mist pt-3">
              <div className="text-[14px] text-stone sm:pt-2.5">Optional</div>
              <ul className="flex flex-wrap gap-2">
                {optional.map(item => {
                  const icon = kitIconFor(item.name)
                  return (
                    <li key={item.name} data-motion={`opt:${item.name}`} className="inline-flex items-center gap-2 min-h-10 pl-1.5 pr-3.5 rounded-full ring-1 ring-inset ring-mist text-[14px] text-stone">
                      <span aria-hidden="true" className="grid place-items-center size-7 rounded-full bg-chalk"
                        dangerouslySetInnerHTML={{ __html: icon ? kitIconSvg(icon, 22) : '' }} />
                      {item.name}
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        {/* ── Notes: route, rain, heat, the lighter option ── */}
        {(highlights && Object.keys(highlights).length > 0 && startHour !== undefined) || routeFallback || kitResult.rain || kitResult.lighterOption || kitResult.heat ? (
          <div className="mt-5">
            {highlights && Object.keys(highlights).length > 0 && startHour !== undefined && (
              <RouteNotes highlights={highlights} startHour={startHour} unit={unit} />
            )}
            {routeFallback && (
              <div data-motion="note:route" className={NOTE}>
                <IconMap size={16} className="text-stone shrink-0 mt-0.5" />
                <span className="text-stone"><strong className="text-ink font-semibold">Weather along your route couldn't be loaded.</strong> This advice uses the forecast at the start; try again later for the full route.</span>
              </div>
            )}
            {kitResult.rain && (
              <div data-motion={`note:rain:${kitResult.rain}`} className={NOTE}>
                <IconRainy size={16} className="text-ink shrink-0 mt-0.5" />
                <span className="text-ink">
                  {kitResult.rain === 'likely'
                    ? <><strong className="font-semibold">Rain is likely:</strong> rain gear included above.</>
                    : <><strong className="font-semibold">Chance of showers:</strong> a packable jacket is listed as optional.</>}
                </span>
              </div>
            )}
            {kitResult.lighterOption && (
              <div data-motion="note:lighter" className={NOTE}>
                <IconCircleInfo size={16} className="text-stone shrink-0 mt-0.5" />
                <span className="text-stone"><strong className="text-ink font-semibold">Riding hard in the cold?</strong> You could go lighter ({kitResult.lighterOption}), but expect to feel cold at the start and on descents.</span>
              </div>
            )}
            {kitResult.heat && (
              <div data-motion="note:heat" className={NOTE}>
                <IconSun size={16} className="text-ink shrink-0 mt-0.5" />
                <span className="text-ink"><strong className="font-semibold">Hot ride:</strong> take an extra bottle and put on sunscreen.</span>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function RouteNotes({ highlights, startHour, unit }: { highlights: RouteHighlights; startHour: number; unit: Unit }) {
  const clock = (offsetH: number) => {
    const min = Math.round((startHour + offsetH) * 12) * 5
    return fmtTime(Math.floor(min / 60) % 24, min % 60, unit)
  }
  const dist = (km: number) => unit === 'F' ? `mile ${Math.round(km * 0.621371)}` : `km ${Math.round(km)}`
  const temp = (c: number) => unit === 'F' ? `${toF(c)}°F` : `${c}°C`
  const { coldest, rain, headwind, descent } = highlights
  const span = (a: number, b: number) => unit === 'F'
    ? `miles ${Math.round(a * 0.621371)}–${Math.round(b * 0.621371)}`
    : `km ${Math.round(a)}–${Math.round(b)}`
  return (
    <div className={NOTE}>
      <IconMap size={16} className="text-stone shrink-0 mt-[2px]" />
      <div className="text-[13px] text-stone leading-[1.5]">
        <strong className="text-ink">Along your route</strong>
        {coldest && (
          <div>
            Coldest around {dist(coldest.km)}
            {coldest.ele !== undefined && ` (${unit === 'F' ? `${Math.round(coldest.ele * 3.28084)} ft` : `${Math.round(coldest.ele)} m`})`}
            {' '}at {clock(coldest.offsetH)}: feels like {temp(coldest.apparentTemp)}
          </div>
        )}
        {rain && (
          <div>Rain likely from {dist(rain.km)}, around {clock(rain.offsetH)} ({rain.precipProb}%)</div>
        )}
        {headwind && (
          <div>Headwind {span(headwind.fromKm, headwind.toKm)} from {clock(headwind.offsetH)}, about {fmtWind(headwind.kmh, unit)}</div>
        )}
        {descent && (
          <div>
            Long descent {span(descent.fromKm, descent.toKm)} (−{unit === 'F' ? `${Math.round(descent.dropM * 3.28084)} ft` : `${descent.dropM} m`})
            {' '}at {clock(descent.offsetH)}: a gilet or jacket for it helps
          </div>
        )}
      </div>
    </div>
  )
}
