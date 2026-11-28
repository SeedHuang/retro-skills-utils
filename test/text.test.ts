import { describe, expect, it } from 'vitest'
import { normalizeText, stripBom, toLf } from '../src/text/normalize.js'

describe('text/normalize', () => {
  it('strips the BOM', () => {
    expect(stripBom('\uFEFFa')).toBe('a')
  })

  it('normalizes CRLF and CR to LF', () => {
    expect(toLf('a\r\nb\rc')).toBe('a\nb\nc')
  })

  it('combines both for normalizeText', () => {
    expect(normalizeText('\uFEFFa\r\nb')).toBe('a\nb')
  })
})
