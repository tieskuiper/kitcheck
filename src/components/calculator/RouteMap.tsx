import { useRef, useEffect, useState } from 'react'
import { IconMap, IconPlusMedium, IconMinusMedium } from '@central-icons-react/round-outlined-radius-3-stroke-2'
import type { HourlySlice } from '../../lib/openmeteo'
import type { GpxRoute } from '../../lib/gpx'
import { VECTOR_STYLE_URL, VECTOR_ATTRIBUTION, FALLBACK_RASTER } from '../../lib/mapTiles'
import { cumulativeKm, type RouteSample, type RouteHighlights } from '../../lib/routeForecast'
import { fmtDistance, fmtElevation, fmtWind, fmtTime, toF, type Unit } from './format'
// Leaflet's CSS as a URL, linked when the map first mounts (not in the page head: it would block the first paint)
import leafletCssUrl from 'leaflet/dist/leaflet.css?url'
import { TEMP_BANDS, getTempBand, tempBandIndex } from '../../lib/tempBand'

const WIND_DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const STYLE_TIMEOUT_MS = 8000

// Feels-like colour along the route: the brand's flat temperature bands (lib/tempBand), no blending.
// Leaflet draws SVG attributes, which can't read CSS variables, so resolve the token once at runtime.
const cssColor = (value: string) => {
  const m = value.match(/^var\((--[^)]+)\)$/)
  return m ? getComputedStyle(document.documentElement).getPropertyValue(m[1]).trim() || '#111111' : value
}
export const tempColor = (c: number) => cssColor(getTempBand(c).color)

/** Feels-like at any km, interpolated between the forecast samples */
function tempAtKm(samples: RouteSample[], km: number): number {
  if (km <= samples[0].km) return samples[0].apparentTemp
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i]
    if (km <= b.km) return a.apparentTemp + (b.apparentTemp - a.apparentTemp) * ((km - a.km) / ((b.km - a.km) || 1))
  }
  return samples[samples.length - 1].apparentTemp
}

// ── Wind badge ────────────────────────────────────────────────────────────────
function WindBadge({ weather, unit }: { weather: HourlySlice; unit: Unit }) {
  const fromLabel = WIND_DIRS[Math.round(weather.windDirection / 45) % 8]
  return (
    <div className="absolute top-3 right-3 z-[400] bg-paper/95 backdrop-blur-sm rounded-card px-[10px] py-[8px] shadow-pop flex items-center gap-[10px] pointer-events-none">
      <div style={{ transform: `rotate(${weather.windDirection}deg)` }} className="flex items-center justify-center text-ink shrink-0">
        <svg viewBox="0 0 14 18" fill="currentColor" width="13" height="17" aria-hidden="true">
          <path d="M7 0 L13.5 15 L7 10.5 L0.5 15 Z" />
        </svg>
      </div>
      <div>
        <div className="font-sans text-[12px] font-semibold text-ink leading-[1.2]">{fmtWind(weather.windspeed, unit)}</div>
        <div className="text-[10px] text-stone mt-[1px]">From {fromLabel}</div>
      </div>
    </div>
  )
}

// ── Route map ─────────────────────────────────────────────────────────────────
/** Add a stylesheet once and wait for it, so the map never renders unstyled */
function loadStylesheet(href: string): Promise<void> {
  const existing = document.querySelector<HTMLLinkElement>(`link[href="${href}"]`)
  if (existing) return Promise.resolve()
  return new Promise(resolve => {
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href })
    link.onload = link.onerror = () => resolve()
    document.head.appendChild(link)
  })
}

function useLeafletCss() {
  useEffect(() => {
    if (document.querySelector('link[data-leaflet-css]')) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'; link.href = leafletCssUrl; link.dataset.leafletCss = ''
    document.head.appendChild(link)
  }, [])
}

export default function RouteMap({ route, unit, weather, samples = [], highlights, startHour }: {
  route: GpxRoute; unit: Unit; weather: HourlySlice | null
  /** Forecast along the route — colours the line by how it feels */
  samples?: RouteSample[]; highlights?: RouteHighlights | null; startHour: number
}) {
  useLeafletCss()
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletMapRef = useRef<import('leaflet').Map | null>(null)
  const leafletRef = useRef<typeof import('leaflet') | null>(null)
  const overlayRef = useRef<import('leaflet').LayerGroup | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!mapRef.current) return
    let map: import('leaflet').Map | null = null
    let cancelled = false

    Promise.all([
      import('leaflet'),
      import('@maplibre/maplibre-gl-leaflet'),
      import('maplibre-gl'),
      // MapLibre 6 runs its worker as a separate module; let Vite bundle it and hand over the URL
      import('maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'),
      // ?url keeps the 83 KB stylesheet out of the page <head>: it only loads once a map is shown
      import('maplibre-gl/dist/maplibre-gl.css?url').then(({ default: href }) => loadStylesheet(href)),
    ]).then(([L, { maplibreGL }, { setWorkerUrl }, { default: workerUrl }]) => {
      if (cancelled || !mapRef.current) return
      setWorkerUrl(workerUrl)

      const latlngs = route.points.map(p => [p.lat, p.lon] as [number, number])

      map = L.map(mapRef.current!, { zoomControl: false, attributionControl: true, scrollWheelZoom: false })
      leafletMapRef.current = map
      leafletRef.current = L
      const leafletMap = map

      // Set the view first — Leaflet only initialises layers (incl. the MapLibre base) once the map has one
      map.fitBounds(L.latLngBounds(latlngs), { padding: [24, 24] })
      // Route line + markers live in their own pane above the base map, redrawn when the forecast changes
      map.createPane('route').style.zIndex = '450'
      overlayRef.current = L.layerGroup().addTo(map)

      // Raster fallback — swaps in at most once
      let fellBack = false
      const useFallback = (base?: import('leaflet').Layer) => {
        if (fellBack || cancelled) return
        fellBack = true
        if (base) leafletMap.removeLayer(base)
        L.tileLayer(FALLBACK_RASTER.url, {
          attribution: FALLBACK_RASTER.attribution,
          maxZoom: FALLBACK_RASTER.maxZoom,
        }).addTo(leafletMap)
      }

      try {
        const vector = maplibreGL({ style: VECTOR_STYLE_URL, attributionControl: false })
        vector.getAttribution = () => VECTOR_ATTRIBUTION
        vector.addTo(leafletMap)
        // Fall back only when the style never loads — a single failed tile shouldn't swap the whole map
        const gl = vector.getMaplibreMap()
        let loaded = false
        gl.once('load', () => { loaded = true })
        gl.on('error', () => { if (!loaded) useFallback(vector) })
        setTimeout(() => { if (!loaded) useFallback(vector) }, STYLE_TIMEOUT_MS)
      } catch {
        // No WebGL (old device, blocked GPU) — MapLibre throws on init
        useFallback()
      }

      setReady(true)
    })

    return () => { cancelled = true; map?.remove(); leafletMapRef.current = null; overlayRef.current = null; setReady(false) }
  }, [route])

  // Route line coloured by feels-like temperature, plus coldest-point and rain markers
  useEffect(() => {
    const L = leafletRef.current, layer = overlayRef.current
    if (!ready || !L || !layer) return
    layer.clearLayers()

    const pts = route.points
    const latlng = (i: number) => [pts[i].lat, pts[i].lon] as [number, number]
    const line = { pane: 'route', weight: 5, opacity: 0.95, lineCap: 'round' as const, lineJoin: 'round' as const }

    if (samples.length >= 2) {
      // Short chunks (~1/60 of the route) each in the colour of its feels-like temperature
      const cum = cumulativeKm(route)
      const chunkKm = Math.max(0.3, route.distanceKm / 60)
      let from = 0
      for (let i = 1; i < pts.length; i++) {
        if (cum[i] - cum[from] >= chunkKm || i === pts.length - 1) {
          const mid = (cum[from] + cum[i]) / 2
          L.polyline(pts.slice(from, i + 1).map((_, k) => latlng(from + k)), { ...line, color: tempColor(tempAtKm(samples, mid)) }).addTo(layer)
          from = i
        }
      }
    } else {
      L.polyline(pts.map((_, i) => latlng(i)), { ...line, color: cssColor('var(--color-signal)') }).addTo(layer)
    }

    const dot = (color: string) => L.divIcon({
      html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2.5px solid ${cssColor('var(--color-paper)')};box-shadow:0 1px 6px rgb(17 17 17 / 0.35)"></div>`,
      className: '', iconSize: [14, 14], iconAnchor: [7, 7],
    })
    L.marker(latlng(0), { icon: dot(cssColor('var(--color-signal)')), pane: 'route', keyboard: false }).addTo(layer)
    L.marker(latlng(pts.length - 1), { icon: dot(cssColor('var(--color-ink)')), pane: 'route', keyboard: false }).addTo(layer)

    // Small labelled pins for what the kit card mentions
    const cum = cumulativeKm(route)
    const pointAtKm = (km: number) => { let i = 0; while (i < cum.length - 1 && cum[i] < km) i++; return latlng(i) }
    const clock = (offsetH: number) => { const m = Math.round((startHour + offsetH) * 12) * 5; return fmtTime(Math.floor(m / 60) % 24, m % 60, unit) }
    const pin = (text: string, color: string) => L.divIcon({
      html: `<div style="position:absolute;left:0;bottom:8px;transform:translateX(-50%);width:max-content;white-space:nowrap;background:${cssColor('var(--color-paper)')};color:${cssColor('var(--color-ink)')};border-left:4px solid ${color};border-radius:6px;padding:3px 7px;font:600 11px/1.2 'DM Sans Variable','DM Sans',sans-serif;box-shadow:0 2px 8px rgb(17 17 17 / 0.18)">${text}</div>`,
      className: '', iconSize: [0, 0],
    })
    const temp = (c: number) => unit === 'F' ? `${toF(c)}°F` : `${c}°C`
    if (highlights?.coldest) {
      const c = highlights.coldest
      L.marker(pointAtKm(c.km), { icon: pin(`Coldest ${temp(c.apparentTemp)} · ${clock(c.offsetH)}`, tempColor(c.apparentTemp)), pane: 'route', keyboard: false }).addTo(layer)
    }
    if (highlights?.rain) {
      const r = highlights.rain
      L.marker(pointAtKm(r.km), { icon: pin(`Rain from ${clock(r.offsetH)}`, cssColor('var(--color-ink)')), pane: 'route', keyboard: false }).addTo(layer)
    }
  }, [ready, route, samples, highlights, unit, startHour])

  const temps = samples.map(s => s.apparentTemp)
  const tMin = temps.length ? Math.min(...temps) : 0, tMax = temps.length ? Math.max(...temps) : 0
  const legendTemp = (c: number) => unit === 'F' ? `${toF(c)}°` : `${c}°`

  return (
    <div className="mt-7 animate-fade-up">
      <div className="bg-paper rounded-card overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 sm:px-[22px] border-b border-mist">
          <div className="flex items-center gap-2">
            <IconMap size={16} className="text-ink shrink-0" />
            <span className="font-sans text-[14px] font-semibold text-ink truncate max-w-[140px] sm:max-w-[220px]">{route.name}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-sans text-[12px] text-stone">{fmtDistance(route.distanceKm, unit)}</span>
            <span className="text-border">·</span>
            <span className="font-sans text-[12px] text-stone">↑ {fmtElevation(route.elevationGainM, unit)}</span>
          </div>
        </div>
        <div className="relative">
          <div ref={mapRef} className="w-full h-[320px] sm:h-[400px]" />
          {/* Custom zoom controls */}
          <div className="absolute top-3 left-3 z-[400] flex flex-col bg-paper/95 backdrop-blur-sm rounded-card shadow-pop overflow-hidden">
            <button onClick={() => leafletMapRef.current?.zoomIn()} aria-label="Zoom in"
              className="p-[9px] flex items-center justify-center text-ink hover:bg-black/5 transition-colors cursor-pointer">
              <IconPlusMedium size={14} />
            </button>
            <div className="h-px bg-mist" />
            <button onClick={() => leafletMapRef.current?.zoomOut()} aria-label="Zoom out"
              className="p-[9px] flex items-center justify-center text-ink hover:bg-black/5 transition-colors cursor-pointer">
              <IconMinusMedium size={14} />
            </button>
          </div>

          {weather && <WindBadge weather={weather} unit={unit} />}
        </div>

        {/* Legend: feels-like range along the route, under the map so it never covers the line */}
        {samples.length >= 2 && (
          <div className="flex items-center gap-3 px-4 py-[10px] sm:px-[22px] border-t border-mist">
            <span className="kc-label">Feels like on the route</span>
            <div className="flex items-center gap-2 kc-num text-[12px] font-semibold text-ink">
              <span>{legendTemp(tMin)}</span>
              <span className="flex gap-[2px] w-16 sm:w-24" aria-hidden="true">
                {TEMP_BANDS.slice(tempBandIndex(tMin), tempBandIndex(tMax) + 1).map(b => (
                  <span key={b.key} className="block flex-1 h-1.5 rounded-[2px]" style={{ background: b.color }} />
                ))}
              </span>
              <span>{legendTemp(tMax)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
