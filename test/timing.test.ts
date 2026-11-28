import { describe, expect, it } from 'vitest'
import { durationMsOf, safe, unionMs } from '../src/timing/index.js'

describe('timing', () => {
  it('computes duration in milliseconds', () => {
    expect(durationMsOf('2026-01-01T00:00:00.000Z', '2026-01-01T00:00:01.000Z')).toBe(1000)
  })

  it('rejects invalid or non-positive ranges', () => {
    expect(() => durationMsOf('bad', '2026-01-01T00:00:01.000Z')).toThrow('时间戳非法')
    expect(() => durationMsOf('2026-01-01T00:00:01.000Z', '2026-01-01T00:00:00.000Z')).toThrow('时间戳差值不为正')
  })

  it('merges overlapping intervals', () => {
    expect(
      unionMs([
        { startedAt: '2026-01-01T00:00:00.000Z', endedAt: '2026-01-01T00:00:02.000Z' },
        { startedAt: '2026-01-01T00:00:01.000Z', endedAt: '2026-01-01T00:00:03.000Z' },
      ]),
    ).toBe(3000)
  })

  it('sanitizes file names for Windows paths', () => {
    expect(safe('a:b/c')).toBe('a~b_c')
    expect(safe('..')).toBe('__')
  })
})
