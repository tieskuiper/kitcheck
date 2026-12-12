import { lazy, Suspense, useEffect, useRef } from 'react'
import { IconPinLocation } from '@central-icons-react/round-outlined-radius-3-stroke-2'
import { useKitCalculator } from './useKitCalculator'
import { Card } from './ui'
import LocationSearch from './LocationSearch'
import RiderProfile from './RiderProfile'
import RideTiming from './RideTiming'
import KitCard from './KitCard'
// The route map (and Leaflet's CSS) loads only once a GPX route is shown: no render-blocking map CSS on first paint
const RouteMap = lazy(() => import('./RouteMap'))
import { INTENSITY_OPTIONS } from './constants'
import { fmtTime } from './format'

// ── Main Calculator ───────────────────────────────────────────────────────────
export default function Calculator() {
  const c = useKitCalculator()
  const hasResult = !!(c.kitResult && c.score && c.weatherLoaded)

  // Phones: once the first result is in, bring it into view (it sits above the inputs there)
  const resultRef = useRef<HTMLDivElement>(null)
  const shownOnce = useRef(false)
  useEffect(() => {
    if (!hasResult || shownOnce.current) return
    shownOnce.current = true
    if (window.matchMedia('(max-width: 767px)').matches) resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [hasResult])

  // The result card's label: when, where, how hard
  const place = c.gpxRoute?.name || c.cityQuery.split(',')[0]
  const day = c.days.find(d => d.index === c.selectedDay)
  const startMin = Math.round(c.selectedHour * 60), endMin = Math.round((c.selectedHour + c.rideDuration) * 60)
  const when = `${day?.label ?? ''} ${fmtTime(Math.floor(startMin / 60) % 24, startMin % 60, c.unit)}–${fmtTime(Math.floor(endMin / 60) % 24, endMin % 60, c.unit)}`
  const effort = INTENSITY_OPTIONS.find(o => o.value === c.intensity)?.label

  return (
    <section id="calculator" className="bg-chalk">
      <div className="container">
        <div className="pt-6 md:pt-10 pb-10 md:pb-16 lg:pb-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-start">

            {/* Left: inputs */}
            <div id="ride-inputs" className="flex flex-col gap-3.5 min-w-0 scroll-mt-24">

              <Card>
                <div className="font-sans text-[14px] font-semibold mb-4">Where are you riding?</div>
                <LocationSearch
                  query={c.cityQuery} setQuery={c.handleSearchInput}
                  suggestions={c.suggestions} onSearch={c.handleSearch}
                  onAutoDetect={c.geolocate} onSelectCity={c.selectCity}
                  onGpxUpload={c.handleGpxUpload} onReset={c.resetAll}
                  loading={c.loading} locating={c.locating} gpxLoading={c.gpxLoading}
                  gpxRouteName={c.gpxRoute?.name ?? ''}
                  locationError={c.locationError}
                  isGeolocated={c.isGeolocated} />
              </Card>

              <RiderProfile
                intensity={c.intensity} onIntensityChange={c.handleIntensityChange}
                warmthBias={c.warmthBias} onWarmthChange={c.handleWarmthChange} />

              {c.forecast && (
                <RideTiming
                  days={c.days} selectedDay={c.selectedDay} onDayChange={c.handleDayChange}
                  selectedHour={c.selectedHour} onHourChange={c.handleHourChange}
                  rideDuration={c.rideDuration} onDurationChange={c.handleDurationChange}
                  gpxRoute={c.gpxRoute} intensity={c.intensity}
                  weather={c.weather} unit={c.unit}
                  speedKmh={c.speedKmh} speedSource={c.speedSource}
                  onSpeedChange={c.handleSpeedChange} onSpeedReset={c.resetSpeed} />
              )}
            </div>

            {/* Right: output */}
            <div ref={resultRef} className={`md:sticky md:top-[88px] min-w-0 scroll-mt-20 ${hasResult ? 'order-first md:order-none' : ''}`}>
              {hasResult && (
                <div className="md:hidden flex justify-end mb-2">
                  <a href="#ride-inputs" className="btn-secondary-outline">Edit ride</a>
                </div>
              )}
              {c.kitResult && c.score && c.weatherLoaded ? (
                <KitCard kitResult={c.kitResult} score={c.score} unit={c.unit} airTempC={c.weather?.temperature} highlights={c.highlights} startHour={c.selectedHour}
                  routeFallback={c.routeFallback} context={[when, place, effort].filter(Boolean).join(' · ')} />
              ) : (
                <div className="kc-panel p-12 text-center text-stone">
                  <IconPinLocation size={26} className="mx-auto mb-3" />
                  <div className="font-sans text-[15px] font-semibold text-stone mb-[6px]">
                    Enter your ride location
                  </div>
                  <div className="text-[13px]">Search a city or tap auto-detect to get your kit</div>
                </div>
              )}
            </div>

          </div>

          {/* Route map — full width below the grid */}
          {c.gpxRoute && c.weatherLoaded && (
            <Suspense fallback={<div className="h-[360px] rounded-panel bg-paper" aria-hidden="true" />}>
              <RouteMap route={c.gpxRoute} unit={c.unit} weather={c.weather}
                samples={c.routeSamples} highlights={c.highlights} startHour={c.selectedHour} />
            </Suspense>
          )}

        </div>
      </div>
    </section>
  )
}
