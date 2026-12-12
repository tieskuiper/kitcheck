import type { HourlySlice } from '../../lib/openmeteo'
import { toF, toMph, type Unit } from './format'

// ── Conditions strip (brand §7): label + number + unit per cell, mist hairlines between ──
export default function WeatherChips({ weather, unit }: { weather: HourlySlice; unit: Unit }) {
  const cells = [
    { label: 'Air temperature', value: unit === 'F' ? toF(weather.temperature) : weather.temperature, unit: `°${unit}` },
    { label: 'Wind', value: unit === 'F' ? toMph(weather.windspeed) : weather.windspeed, unit: unit === 'F' ? 'mph' : 'km/h' },
    { label: 'Rain', value: weather.precipProb, unit: '%' },
    { label: 'Cloud', value: weather.cloudcover, unit: '%' },
  ]
  return (
    <dl className="grid grid-cols-2 sm:grid-cols-4 mt-4 rounded-card bg-chalk divide-mist [&>div]:border-mist [&>div:nth-child(n+3)]:border-t sm:[&>div:nth-child(n+3)]:border-t-0 [&>div:nth-child(even)]:border-l sm:[&>div:nth-child(n+2)]:border-l animate-fade-up">
      {cells.map(c => (
        <div key={c.label} className="px-3 py-2.5 min-w-0">
          <dt className="kc-label">{c.label}</dt>
          <dd className="mt-1 text-ink"><span className="kc-num text-num">{c.value}</span><span className="text-[13px] font-medium text-stone ml-1">{c.unit}</span></dd>
        </div>
      ))}
    </dl>
  )
}
