import { describe, expect, it } from 'vitest'
import { haversineKm, type GpxRoute } from './gpx'
import { ROUTE_CONSTANTS, findDescents, keyPoints, sampleRoute } from './routeForecast'

// Straight north, 41 points 0.01° apart (~1.11 km): climbs 300 m to point 10, descends to 0 m at point 30, then flat
const points = Array.from({ length: 41 }, (_, i) => ({
  lat: 52 + i * 0.01, lon: 4.5, ele: i <= 10 ? i * 30 : i <= 30 ? 300 - (i - 10) * 15 : 0,
}))
let d = 0
for (let i = 1; i < points.length; i++) d += haversineKm(points[i - 1], points[i])
const route: GpxRoute = { name: 't', points, distanceKm: Math.round(d * 10) / 10, elevationGainM: 300, startLat: 52, startLon: 4.5 }

describe('route fixture', () => {
  it('is 44.5 km', () => {
    expect(route.distanceKm).toBe(44.5)
  })
})

describe('sampleRoute', () => {
  const samples = sampleRoute(route)

  it('samples along the route, always including start, end and summit', () => {
    expect(samples.length).toBe(9)
    expect(samples[0].km).toBe(0)
    expect(samples[samples.length - 1].km).toBeCloseTo(44.5, 1)
    expect(samples.some((p) => p.ele === 300)).toBe(true)
    expect(samples[0].bearing).toBeCloseTo(0, 1)
  })

  it('never exceeds MAX_POINTS on a long route', () => {
    const long = Array.from({ length: 301 }, (_, i) => ({ lat: 52 + i * 0.009, lon: 4.5 }))
    const longRoute: GpxRoute = { name: 'long', points: long, distanceKm: 300, elevationGainM: 0, startLat: 52, startLon: 4.5 }
    expect(sampleRoute(longRoute).length).toBeLessThanOrEqual(ROUTE_CONSTANTS.MAX_POINTS)
  })
})

describe('keyPoints', () => {
  it('reduces the samples to FALLBACK_POINTS', () => {
    const key = keyPoints(sampleRoute(route))
    expect(key.length).toBe(ROUTE_CONSTANTS.FALLBACK_POINTS)
    expect(key.map((p) => Math.round(p.km * 10) / 10)).toEqual([0, 6.7, 11.1, 27.8, 44.5])
  })

  it('returns a short array unchanged', () => {
    const three = sampleRoute(route).slice(0, 3)
    expect(keyPoints(three)).toEqual(three)
  })
})

describe('findDescents', () => {
  it('finds the long descent', () => {
    const descents = findDescents(route)
    expect(descents.length).toBe(1)
    expect(descents[0].dropM).toBe(300)
    expect(descents[0].fromKm).toBeCloseTo(11.1, 1)
    expect(descents[0].toKm).toBeCloseTo(33.4, 1)
  })

  it('returns nothing when a point has no elevation', () => {
    const noEle = { ...route, points: route.points.map((p, i) => (i === 5 ? { lat: p.lat, lon: p.lon } : p)) }
    expect(findDescents(noEle)).toEqual([])
  })
})
