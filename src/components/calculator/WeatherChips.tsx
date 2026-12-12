import { IconThermostat, IconWind, IconRainy, IconCloud } from '@central-icons-react/round-outlined-radius-3-stroke-2'
import type { HourlySlice } from '../../lib/openmeteo'
import { toF, fmtWind, type Unit } from './format'

// ── Weather chips ─────────────────────────────────────────────────────────────
export default function WeatherChips({ weather, unit }: { weather: HourlySlice; unit: Unit }) {
  const temp = unit === 'F' ? `${toF(weather.temperature)}°F` : `${weather.temperature}°C`
  const chips = [
    { icon: <IconThermostat size={18} className="text-ink shrink-0" />, label: 'Temperature', value: temp },
    { icon: <IconWind size={18} className="text-ink shrink-0" />, label: 'Wind', value: fmtWind(weather.windspeed, unit) },
    { icon: <IconRainy size={18} className="text-ink shrink-0" />, label: 'Rain', value: `${weather.precipProb}%` },
    { icon: <IconCloud size={18} className="text-ink shrink-0" />, label: 'Cloud', value: `${weather.cloudcover}%` },
  ]
  return (
    <div className="grid grid-cols-2 gap-2 mt-3 animate-fade-up">
      {chips.map(c => (
        <div key={c.label} className="bg-chalk rounded-[12px] py-2.5 px-3 flex items-center gap-2 md:gap-3">
          {c.icon}
          <div>
            <div className="kc-num text-[13px] font-semibold text-ink leading-[1.2]">{c.value}</div>
            <div className="text-[11px] text-stone">{c.label}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
