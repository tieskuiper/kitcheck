import { describe, expect, it } from 'vitest'
import { haversineKm, type GpxRoute } from './gpx'
import { durationFor, estimatedAvgSpeed, recordedAvgSpeed } from './rideDuration'

// Straight north, 41 points 0.01° apart (~1.11 km): 44.5 km with 300 m of climbing
const points = Array.from({ length: 41 }, (_, i) => ({
  lat: 52 + i * 0.01, lon: 4.5, ele: i <= 10 ? i * 30 : i <= 30 ? 300 - (i - 10) * 15 : 0,
}))
let d = 0
for (let i = 1; i < points.length; i++) d += haversineKm(points[i - 1], points[i])
const route: GpxRoute = { name: 't', points, distanceKm: Math.round(d * 10) / 10, elevationGainM: 300, startLat: 52, startLon: 4.5 }

describe('estimatedAvgSpeed', () => {
  it('depends on intensity', () => {
    expect(estimatedAvgSpeed(route, 'moderate')).toBe(22.5)
    expect(estimatedAvgSpeed(route, 'race')).toBe(29)
  })
})

describe('durationFor', () => {
  it('rounds to 5 minutes', () => {
    expect(durationFor(route, 26)).toBe(1.75)
  })

  it('clamps to 0.25-12 h', () => {
    expect(durationFor(route, 1)).toBe(12)
    expect(durationFor(route, 1000)).toBe(0.25)
  })
})

describe('recordedAvgSpeed', () => {
  it('is undefined without recorded time and distance / time with it', () => {
    expect(recordedAvgSpeed(route)).toBeUndefined()
    expect(recordedAvgSpeed({ ...route, recordedMovingHours: 1.5 })).toBe(29.5)
  })
})
