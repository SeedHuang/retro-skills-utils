/** CLI 样板单源：带退出码的错误、必填校验、旗标解析、主模块判定。 */
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export interface CliFailure extends Error {
  exitCode?: number
  code?: string
}

/** 输入错统一走 exitCode 2；第三个参数给机器可判的错误码。 */
export function fail(exitCode: number, message: string, code?: string): CliFailure {
  const e = new Error(message) as CliFailure
  e.exitCode = exitCode
  if (code !== undefined) e.code = code
  return e
}

/** 必填旗标：缺一个即 exit 2。 */
export function need(flags: Record<string, unknown>, names: string[]): void {
  for (const n of names) if (!flags[n]) throw fail(2, `必须给 --${n}`)
}

export interface ParseFlagsOptions {
  booleanFlags?: string[]
  repeatable?: string[]
  /** 每个 `--xxx` 都会回调（不限于未知旗标），供调用方自行登记。 */
  onFlag?: (bare: string, raw: string) => void
}

/** 解析 `--name value`：booleanFlags 视为开关，repeatable 累积成数组，其余取单值。 */
export function parseFlags(argv: string[], { booleanFlags = [], repeatable = [], onFlag }: ParseFlagsOptions = {}): Record<string, unknown> {
  const bools = new Set(booleanFlags)
  const reps = new Set(repeatable)
  const flags: Record<string, unknown> = {}
  for (let i = 0; i < argv.length; i += 1) {
    const name = argv[i] ?? ''
    if (!name.startsWith('--')) throw fail(2, `未知参数：${name}`)
    const bare = name.slice(2)
    if (onFlag) onFlag(bare, name)
    if (bools.has(bare)) {
      flags[bare] = true
      continue
    }
    const value = argv[i + 1]
    if (value === undefined || value.startsWith('--')) throw fail(2, `${name} 缺值`)
    if (reps.has(bare)) {
      const acc = (flags[bare] as string[] | undefined) ?? []
      acc.push(value)
      flags[bare] = acc
    } else {
      flags[bare] = value
    }
    i += 1
  }
  return flags
}

/** `--x '<json>'`：坏 JSON 即 exit 2。 */
export function parseJsonFlag(value: string, name: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    throw fail(2, `--${name} 不是合法 JSON`)
  }
}

/** 当前模块是否被直接执行；必须由调用方传 import.meta.url。 */
export function isMainModule(importMetaUrl: string): boolean {
  try {
    return Boolean(importMetaUrl) && Boolean(process.argv[1]) && resolve(process.argv[1] as string) === fileURLToPath(importMetaUrl)
  } catch {
    return false
  }
}
