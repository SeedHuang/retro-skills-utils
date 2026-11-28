import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { VERSION } from '../src/index.js'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as {
  name: string
  version: string
  type: string
  sideEffects: boolean
  exports: Record<string, unknown>
}

describe('package contract', () => {
  it('is an ESM package with no side effects', () => {
    expect(pkg.name).toBe('@seedhuang/retro-skills-utils')
    expect(pkg.type).toBe('module')
    expect(pkg.sideEffects).toBe(false)
  })

  it('declares a resolvable root export', () => {
    expect(pkg.exports['.']).toBeTruthy()
    expect(VERSION).toBe(pkg.version)
  })

  it('declares the skeleton subpaths', () => {
    for (const key of ['./markdown', './markdown/rows', './fs/json', './cli/run']) {
      expect(pkg.exports[key]).toBeTruthy()
    }
  })
})
