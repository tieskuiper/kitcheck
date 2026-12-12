// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import { haversineKm, parseGpx } from './gpx'

const gpx = (pts: string, name = '<name>Test loop</name>') =>
  `<?xml version="1.0"?><gpx version="1.1" xmlns="http://www.topografix.com/GPX/1/1"><trk>${name}<trkseg>${pts}</trkseg></trk></gpx>`
const pt = (lat: number, lon: number, ele?: number, time?: string) =>
  `<trkpt lat="${lat}" lon="${lon}">${ele !== undefined ? `<ele>${ele}</ele>` : ''}${time ? `<time>${time}</time>` : ''}</trkpt>`

// 13 points ~222 m apart, one minute apart; an optional extra gap (minutes) before point `gapAt`
const timed = (gapAt?: number, gapMin = 10) =>
  Array.from({ length: 13 }, (_, i) => {
    const minutes = i + (gapAt !== undefined && i >= gapAt ? gapMin - 1 : 0)
    const t = new Date(Date.UTC(2026, 0, 1, 8, minutes)).toISOString()
    return pt(52 + i * 0.002, 4.5, undefined, t)
  }).join('')

describe('haversineKm', () => {
  it('is about 111.2 km per degree of latitude', () => {
    expect(haversineKm({ lat: 0, lon: 0 }, { lat: 1, lon: 0 })).toBeCloseTo(111.195, 2)
  })
})

describe('parseGpx', () => {
  it('reads name, start, distance and elevation gain', () => {
    const route = parseGpx(gpx(pt(52, 4.5, 0) + pt(52.01, 4.5, 10) + pt(52.02, 4.5, 5) + pt(52.03, 4.5, 20)))
    expect(route.name).toBe('Test loop')
    expect(route.points.length).toBe(4)
    expect(route.startLat).toBe(52)
    expect(route.startLon).toBe(4.5)
    expect(route.elevationGainM).toBe(25)
    expect(route.distanceKm).toBeCloseTo(3.3, 1)
    expect(route.recordedMovingHours).toBeUndefined()
  })

  it('falls back to a default name', () => {
    expect(parseGpx(gpx(pt(52, 4.5, 0) + pt(52.01, 4.5, 10), '')).name).toBe('Uploaded Route')
  })

  it('throws without track points', () => {
    expect(() => parseGpx(gpx(''))).toThrow('No track points found in GPX file')
  })

  it('throws on invalid coordinates', () => {
    expect(() => parseGpx(gpx(pt(95, 4.5, 0) + pt(52, 4.5, 0)))).toThrow('GPX contains invalid coordinates.')
  })

  it('counts recorded moving time', () => {
    expect(parseGpx(gpx(timed())).recordedMovingHours).toBeCloseTo(12 / 60, 5)
  })

  it('does not count a long gap as moving time', () => {
    expect(parseGpx(gpx(timed(7))).recordedMovingHours).toBeCloseTo(11 / 60, 5)
  })
})
