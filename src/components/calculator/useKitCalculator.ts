import { useState, useRef, useMemo, useEffect } from 'react'
import { preferredUnit, saveUnit } from '../../lib/units'
import {
  fetchForecast, reverseGeocode, searchCity,
  getHourlyRange, getDayLabels,
  fetchForecasts, fetchForecastsEach,
  type HourlySlice, type CityResult,
} from '../../lib/openmeteo'
import {
  getRideKitRecommendation, scoreLabel,
  type KitResult, type Intensity, type HourWeather,
} from '../../lib/kitLogic'
import { parseGpx, type GpxRoute } from '../../lib/gpx'
import {
  sampleRoute, keyPoints, findDescents, routeWeather, hourlyFromRoute, routeHighlights,
  type RouteModel, type RouteHighlights, type RouteSample,
} from '../../lib/routeForecast'
import {
  durationFor, estimatedAvgSpeed, initialSpeed, saveSpeed, type SpeedSource,
} from '../../lib/rideDuration'
import { track } from '../../lib/consent'
import { latestRequest } from '../../lib/latestRequest'
import type { Unit } from './format'

// The full route request can be slow: past this, retry with a few key points, then the start only
const ROUTE_FORECAST_TIMEOUT_MS = 10_000
const KEY_POINTS_TIMEOUT_MS = 8_000

// ── Calculator state + handlers ───────────────────────────────────────────────
export function useKitCalculator() {
  const [cityQuery, setCityQuery] = useState('')
  const [suggestions, setSuggestions] = useState<CityResult[]>([])
  const [locationName, setLocationName] = useState('')
  const [locationError, setLocationError] = useState('')
  const [loading, setLoading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [gpxLoading, setGpxLoading] = useState(false)
  const [weatherLoaded, setWeatherLoaded] = useState(false)
  const [gpxRoute, setGpxRoute] = useState<GpxRoute | null>(null)
  const [isGeolocated, setIsGeolocated] = useState(false)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [forecast, setForecast] = useState<any>(null)
  const [weather, setWeather] = useState<HourlySlice | null>(null)
  // Weather per ride hour that the kit logic works on (start point, or along the GPX route)
  const [kitHours, setKitHours] = useState<HourWeather[]>([])
  const [highlights, setHighlights] = useState<RouteHighlights | null>(null)
  const [routeSamples, setRouteSamples] = useState<RouteSample[]>([])
  // GPX loaded, but weather along the route couldn't be fetched: advice uses the start point
  const [routeFallback, setRouteFallback] = useState(false)
  const days = getDayLabels()
  const [selectedDay, setSelectedDay] = useState(0)
  // Stored as float with 0.5 precision (e.g. 8.5 = 08:30)
  const [selectedHour, setSelectedHour] = useState<number>(8)
  const [rideDuration, setRideDuration] = useState(2)
  // GPX only: average speed drives the duration (manual slider is for rides without a route)
  const [speedKmh, setSpeedKmh] = useState(0)
  const [speedSource, setSpeedSource] = useState<SpeedSource>('estimate')
  const [intensity, setIntensity] = useState<Intensity>('moderate')
  const [warmthBias, setWarmthBias] = useState(0)
  const [kitResult, setKitResult] = useState<KitResult | null>(null)
  const [unit, setUnit] = useState<Unit>('C')

  const searchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  // Forecasts along the loaded GPX route; a ref so handlers always see the current route
  const routeRef = useRef<RouteModel | null>(null)
  // One id per location request (city, my location, GPX, reset) and per suggestion lookup:
  // a slow answer that arrives after the rider moved on must not overwrite the newer state
  const locationReq = useRef(latestRequest()).current
  const suggestReq = useRef(latestRequest()).current
  const score = useMemo(() => kitResult ? scoreLabel(kitResult.score) : null, [kitResult])

  function recalculate(hours: HourWeather[], wb: number, int: Intensity) {
    setKitResult(getRideKitRecommendation(hours, wb, int))
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  function updateWeather(fc: any, day: number, hour: number, duration: number, wb: number, int: Intensity) {
    // Floor hour so fractional start times (08:30) still use whole-hour forecast slices
    const slices = getHourlyRange(fc, day, Math.floor(hour), duration)
    if (slices.length) setWeather(slices[0])
    let hours: HourWeather[] = slices.map(s => ({ apparentTemp: s.apparentTemp, windspeed: s.windspeed, precipProb: s.precipProb }))

    // GPX: weather at each point of the route for the moment the rider gets there
    const route = routeRef.current
    if (route) {
      const samples = routeWeather(route.forecasts, route.points, route.distanceKm, day, hour, duration)
      if (samples.length) hours = hourlyFromRoute(samples, duration)
      setHighlights(samples.length ? routeHighlights(samples, route.descents, route.distanceKm, duration) : null)
      setRouteSamples(samples)
    } else {
      setHighlights(null)
      setRouteSamples([])
    }

    setKitHours(hours)
    if (hours.length) recalculate(hours, wb, int)
  }

  async function loadForecast(id: number, lat: number, lon: number, hour = selectedHour, duration = rideDuration, route?: GpxRoute) {
    setLoading(true); setForecast(null); setKitResult(null); setLocationError(''); setRouteFallback(false)
    try {
      let fc
      if (route) {
        // One request for all route points; the first is the start
        let points = sampleRoute(route)
        let forecasts
        try {
          forecasts = await fetchForecasts(points, ROUTE_FORECAST_TIMEOUT_MS)
        } catch {
          // Too slow or rate-limited: the decisive points (start, summit, finish…) one by one;
          // points that fail are left out, as long as the start comes through
          const got = await fetchForecastsEach(keyPoints(points), KEY_POINTS_TIMEOUT_MS).catch(() => undefined)
          if (!locationReq.isCurrent(id)) return
          if (got) ({ points, forecasts } = got)
        }
        if (!locationReq.isCurrent(id)) return
        if (forecasts) {
          routeRef.current = { points, forecasts, distanceKm: route.distanceKm, descents: findDescents(route) }
          fc = forecasts[0]
        } else {
          // Last resort: the route still loads, with the start point's forecast and a note
          routeRef.current = null
          setRouteFallback(true)
          fc = await fetchForecast(lat, lon)
          if (!locationReq.isCurrent(id)) return
        }
      } else {
        routeRef.current = null
        fc = await fetchForecast(lat, lon)
        if (!locationReq.isCurrent(id)) return
      }
      setForecast(fc)
      setWeatherLoaded(true)
      updateWeather(fc, selectedDay, hour, duration, warmthBias, intensity)
    } catch {
      if (!locationReq.isCurrent(id)) return
      setLocationError('Could not load forecast. Please try again.')
      track('forecast_error')
    }
    finally { if (locationReq.isCurrent(id)) setLoading(false) }
  }

  async function handleSearch() {
    if (!cityQuery.trim()) return
    if (weatherLoaded && cityQuery === locationName) return
    clearTimeout(searchTimer.current)
    setSuggestions([])
    const id = locationReq.next(); suggestReq.next()
    let results: CityResult[]
    try {
      results = await searchCity(cityQuery)
    } catch {
      // Geocoding down or too slow: say so instead of a search button that does nothing
      if (locationReq.isCurrent(id)) setLocationError('Could not search for that location. Please try again.')
      return
    }
    if (!locationReq.isCurrent(id)) return
    if (results[0]) { await selectCity(results[0], 'search') }
    else {
      setLocationError(`Could not find "${cityQuery}". Try a different location.`)
      track('search_no_result')
    }
  }

  function handleSearchInput(val: string) {
    setCityQuery(val)
    clearTimeout(searchTimer.current)
    const id = suggestReq.next()
    if (val.length < 2) { setSuggestions([]); return }
    searchTimer.current = setTimeout(async () => {
      let found: CityResult[] = []
      try { found = await searchCity(val) } catch { /* no suggestions */ }
      if (suggestReq.isCurrent(id)) setSuggestions(found)
    }, 350)
  }

  async function selectCity(s: CityResult, method: 'search' | 'suggestion' = 'suggestion') {
    const id = locationReq.next()
    // Cancel pending and in-flight suggestion lookups so the dropdown doesn't reopen after choosing
    clearTimeout(searchTimer.current)
    suggestReq.next()
    setGpxLoading(false) // a GPX upload still in flight is now stale and won't clear its own spinner
    setGpxRoute(null); setIsGeolocated(false)
    setLocationName(s.name); setCityQuery(s.name); setSuggestions([])
    const currentHour = new Date().getHours()
    setSelectedHour(currentHour)
    track('location_selected', { method })
    await loadForecast(id, s.lat, s.lon, currentHour)
  }

  async function geolocate() {
    if (!navigator.geolocation) { setLocationError('Geolocation not supported.'); return }
    const id = locationReq.next()
    setGpxLoading(false) // a GPX upload still in flight is now stale and won't clear its own spinner
    setLocating(true); setLocationError('')
    navigator.geolocation.getCurrentPosition(async pos => {
      if (!locationReq.isCurrent(id)) { setLocating(false); return }
      const { latitude: lat, longitude: lon } = pos.coords
      const name = await reverseGeocode(lat, lon)
      if (!locationReq.isCurrent(id)) { setLocating(false); return }
      const currentHour = new Date().getHours()
      setSelectedHour(currentHour)
      setGpxRoute(null); setIsGeolocated(true)
      setLocationName(name); setCityQuery(name); setLocating(false)
      track('location_selected', { method: 'geolocation' })
      await loadForecast(id, lat, lon, currentHour)
    }, err => {
      if (!locationReq.isCurrent(id)) { setLocating(false); return }
      setLocationError(err.code === err.TIMEOUT
        ? 'Could not detect your location. Please search manually.'
        : 'Location denied. Please search manually.')
      setLocating(false)
      track('geolocation_denied')
    }, { timeout: 15_000, maximumAge: 10 * 60_000 })
  }

  async function handleGpxUpload(file: File) {
    if (file.size > 10 * 1024 * 1024) {
      setLocationError('GPX file is too large (max 10 MB).')
      track('gpx_error', { reason: 'too_large' })
      return
    }
    const id = locationReq.next()
    setGpxLoading(true); setLocationError('')
    try {
      const text = await file.text()
      if (!locationReq.isCurrent(id)) return
      const route = parseGpx(text)
      const speed = initialSpeed(route, intensity)
      const estDuration = durationFor(route, speed.kmh)
      setGpxRoute(route); setIsGeolocated(false)
      setSpeedKmh(speed.kmh); setSpeedSource(speed.source)
      setRideDuration(estDuration)
      const name = await reverseGeocode(route.startLat, route.startLon)
      if (!locationReq.isCurrent(id)) return
      const currentHour = new Date().getHours()
      setSelectedHour(currentHour)
      setLocationName(name); setCityQuery(name)
      track('location_selected', { method: 'gpx', distance_km: Math.round(route.distanceKm), speed_source: speed.source })
      await loadForecast(id, route.startLat, route.startLon, currentHour, estDuration, route)
    } catch (err) {
      if (!locationReq.isCurrent(id)) return
      setLocationError(err instanceof Error ? err.message : 'Could not read GPX file.')
      track('gpx_error')
    } finally {
      if (locationReq.isCurrent(id)) setGpxLoading(false)
    }
  }

  function resetAll() {
    track('location_reset')
    locationReq.next(); suggestReq.next()
    // Stale answers no longer clear their own spinners, so reset does it
    setLoading(false); setLocating(false); setGpxLoading(false)
    setCityQuery('')
    setLocationName('')
    setSuggestions([])
    setLocationError('')
    setForecast(null)
    setWeather(null)
    setKitHours([])
    setHighlights(null)
    setRouteSamples([])
    setRouteFallback(false)
    routeRef.current = null
    setWeatherLoaded(false)
    setKitResult(null)
    setGpxRoute(null)
    setIsGeolocated(false)
    setRideDuration(2)
  }

  function handleDayChange(day: number) {
    setSelectedDay(day)
    track('day_change', { day_offset: day })
    if (forecast) updateWeather(forecast, day, selectedHour, rideDuration, warmthBias, intensity)
  }

  function handleHourChange(hour: number) {
    setSelectedHour(hour)
    track('start_time_change', { start_hour: hour }, 1000)
    if (forecast) updateWeather(forecast, selectedDay, hour, rideDuration, warmthBias, intensity)
  }

  function handleDurationChange(dur: number) {
    setRideDuration(dur)
    track('duration_change', { duration_h: dur }, 1000)
    if (forecast) updateWeather(forecast, selectedDay, selectedHour, dur, warmthBias, intensity)
  }

  function applySpeed(kmh: number, source: SpeedSource, int = intensity) {
    if (!gpxRoute) return
    const dur = durationFor(gpxRoute, kmh)
    setSpeedKmh(kmh); setSpeedSource(source); setRideDuration(dur)
    if (forecast) updateWeather(forecast, selectedDay, selectedHour, dur, warmthBias, int)
  }

  /** Rider sets their own average speed: used for this and future routes */
  function handleSpeedChange(kmh: number) {
    saveSpeed(kmh)
    applySpeed(kmh, 'custom')
    track('speed_adjusted', { speed_kmh: kmh }, 1000)
  }

  /** Back to the estimate from intensity + climbing, and forget the saved speed */
  function resetSpeed() {
    if (!gpxRoute) return
    saveSpeed(undefined)
    applySpeed(estimatedAvgSpeed(gpxRoute, intensity), 'estimate')
    track('speed_reset')
  }

  function handleIntensityChange(int: Intensity) {
    setIntensity(int)
    track('intensity_change', { intensity: int })
    if (gpxRoute && speedSource === 'estimate') {
      // Only an estimated speed follows intensity; a recorded or own speed stays put
      applySpeed(estimatedAvgSpeed(gpxRoute, int), 'estimate', int)
    } else if (kitHours.length) {
      recalculate(kitHours, warmthBias, int)
    }
  }

  function handleWarmthChange(wb: number) {
    setWarmthBias(wb)
    track('warmth_change', { warmth_bias: wb }, 1000)
    if (kitHours.length) recalculate(kitHours, wb, intensity)
  }

  // Header buttons (outside the React island) talk to the calculator via window events
  useEffect(() => {
    const handler = () => geolocate()
    window.addEventListener('kitcheck:geolocate', handler)
    return () => window.removeEventListener('kitcheck:geolocate', handler)
  }, [])

  // °C unless chosen before or in a US timezone (same check as the header toggle)
  useEffect(() => {
    setUnit(preferredUnit())
  }, [])

  useEffect(() => {
    const handler = (e: Event) => {
      const next = (e as CustomEvent<{ unit: Unit }>).detail.unit
      setUnit(next)
      saveUnit(next)
      track('unit_change', { unit: next })
    }
    window.addEventListener('kitcheck:unit', handler)
    return () => window.removeEventListener('kitcheck:unit', handler)
  }, [])

  // One event per settled recommendation (debounced so slider drags count once)
  useEffect(() => {
    if (!kitResult || !score) return
    track('recommendation_shown', {
      conditions: score.label, score: kitResult.score, feels_like_c: kitResult.feelsLikeC, rain: kitResult.rain ?? 'none', intensity, warmth_bias: warmthBias,
      ride_hours: rideDuration, location_mode: gpxRoute ? 'gpx' : 'location',
    }, 1500)
  }, [kitResult])

  return {
    // location
    cityQuery, suggestions, locationError, loading, locating, gpxLoading, gpxRoute, isGeolocated,
    handleSearch, handleSearchInput, selectCity, geolocate, handleGpxUpload, resetAll,
    // ride + rider
    forecast, weather, weatherLoaded, days, selectedDay, selectedHour, rideDuration, intensity, warmthBias, unit,
    handleDayChange, handleHourChange, handleDurationChange, handleIntensityChange, handleWarmthChange,
    speedKmh, speedSource, handleSpeedChange, resetSpeed,
    // result
    kitResult, score, highlights, routeSamples, routeFallback,
  }
}
