import { describe, expect, it } from 'vitest'
import { latestRequest } from './latestRequest'

describe('latestRequest', () => {
  it('numbers requests upwards', () => {
    const req = latestRequest()
    expect(req.next()).toBe(1)
    expect(req.next()).toBe(2)
  })

  it('makes earlier requests stale', () => {
    const req = latestRequest()
    const a = req.next()
    const b = req.next()
    expect(req.isCurrent(a)).toBe(false)
    expect(req.isCurrent(b)).toBe(true)
  })

  it('keeps separate instances independent', () => {
    const one = latestRequest()
    const two = latestRequest()
    const a = one.next()
    two.next()
    two.next()
    expect(one.isCurrent(a)).toBe(true)
  })
})
