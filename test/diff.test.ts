import { describe, expect, it } from 'vitest'
import { compareBuffers, diffSet } from '../src/diff/index.js'

describe('diff', () => {
  it('compareBuffers returns null for equal buffers', () => {
    expect(compareBuffers('a\nb', 'a\nb')).toBeNull()
  })

  it('compareBuffers reports the first differing line and byte', () => {
    const m = compareBuffers('a\nc', 'a\nb')
    expect(m).toMatchObject({ code: 'Mismatch', line: 2, byte: 2 })
  })

  it('diffSet excludes ignorable expected lines by content', () => {
    const d = diffSet('a\nb\nc', 'a\nX\nc', ['X'])
    expect(d.raw).toEqual([{ index: 1, line: 'X' }])
    expect(d.unallowed).toEqual([])
  })

  it('diffSet reports extra actual lines as unallowed', () => {
    const d = diffSet('a\nb', 'a', [])
    expect(d.raw).toEqual([{ index: 1, line: null }])
    expect(d.unallowed).toHaveLength(1)
  })
})
