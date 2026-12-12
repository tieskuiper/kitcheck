import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchCity } from './openmeteo'

function stubFetch(body: unknown, status = 200) {
  const mock = vi.fn(async (..._args: [string, RequestInit?]) => new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', mock)
  return mock
}

afterEach(() => vi.unstubAllGlobals())

describe('searchCity', () => {
  it('maps geocoding results to name, lat and lon', async () => {
    stubFetch({ results: [{ name: 'Leiden', admin1: 'South Holland', country: 'Netherlands', latitude: 52.16, longitude: 4.49 }] })
    expect(await searchCity('Leiden')).toEqual([{ name: 'Leiden, South Holland, Netherlands', lat: 52.16, lon: 4.49 }])
  })

  it('returns an empty list when there are no results', async () => {
    stubFetch({})
    expect(await searchCity('zzzz')).toEqual([])
  })

  it('throws when the service answers with an error status', async () => {
    stubFetch({}, 500)
    await expect(searchCity('x')).rejects.toThrow('Location search unavailable')
  })

  it('sends a timeout signal', async () => {
    const mock = stubFetch({})
    await searchCity('x')
    expect(mock.mock.calls[0][1]?.signal).toBeInstanceOf(AbortSignal)
  })

  it('URL-encodes the query', async () => {
    const mock = stubFetch({})
    await searchCity('São Paulo')
    expect(mock.mock.calls[0][0]).toContain('name=S%C3%A3o%20Paulo')
  })
})
