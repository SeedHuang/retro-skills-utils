/** buffer / 行级差异比较。 */

export interface BufferMismatch {
  code: 'Mismatch'
  line: number
  byte: number
}

export interface DiffEntry {
  index: number
  line: string | null
}

export interface DiffResult {
  raw: DiffEntry[]
  unallowed: DiffEntry[]
}

export function compareBuffers(actual: Buffer | string, expected: Buffer | string): BufferMismatch | null {
  const a = Buffer.isBuffer(actual) ? actual : Buffer.from(actual, 'utf8')
  const b = Buffer.isBuffer(expected) ? expected : Buffer.from(expected, 'utf8')
  if (a.equals(b)) return null
  const n = Math.min(a.length, b.length)
  let i = 0
  while (i < n && a[i] === b[i]) i += 1
  const line = a.subarray(0, i).toString('utf8').split('\n').length
  return { code: 'Mismatch', line, byte: i }
}

/** 逐行比对；ignorable 按行内容排除，不按 index。 */
export function diffSet(actual: Buffer | string, expected: Buffer | string, ignorable: string[] = []): DiffResult {
  const a = (Buffer.isBuffer(actual) ? actual : Buffer.from(actual, 'utf8')).toString('utf8').split('\n')
  const b = (Buffer.isBuffer(expected) ? expected : Buffer.from(expected, 'utf8')).toString('utf8').split('\n')
  const allowed = new Set(ignorable)
  const raw: DiffEntry[] = []
  const n = Math.max(a.length, b.length)
  for (let i = 0; i < n; i += 1) {
    const line = i < b.length ? (b[i] ?? '') : null
    const actualLine = i < a.length ? (a[i] ?? '') : null
    if (line !== actualLine) raw.push({ index: i, line })
  }
  const unallowed = raw.filter((d) => d.line === null || !allowed.has(d.line))
  return { raw, unallowed }
}
