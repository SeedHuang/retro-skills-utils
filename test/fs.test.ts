import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readJson, readJsonIf, readJsonSafe, writeJson } from '../src/fs/json.js'
import { writeFileAtomic } from '../src/fs/atomic-write.js'

const tmp = () => mkdtempSync(join(tmpdir(), 'rsu-fs-'))

describe('fs/json', () => {
  it('reads BOM-prefixed JSON and keeps the three read states', () => {
    const dir = tmp()
    try {
      const p = join(dir, 'a.json')
      writeFileSync(p, '\uFEFF{"a":1}')
      expect(readJson(p)).toEqual({ a: 1 })
      expect(readJsonIf(join(dir, 'missing.json'))).toBeNull()
      writeFileSync(join(dir, 'bad.json'), '{')
      expect(readJsonSafe(join(dir, 'bad.json'))).toBeNull()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  it('writes 2-space JSON with a trailing newline', () => {
    const dir = tmp()
    try {
      const p = join(dir, 'out.json')
      writeJson(p, { a: 1 })
      expect(readFileSync(p, 'utf8')).toBe('{\n  "a": 1\n}\n')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('fs/atomic-write', () => {
  it('writes the target and leaves no temp file', () => {
    const dir = tmp()
    try {
      const p = join(dir, 'x.txt')
      writeFileAtomic(p, 'hello')
      expect(readFileSync(p, 'utf8')).toBe('hello')
      expect(readdirSync(dir)).toEqual(['x.txt'])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
