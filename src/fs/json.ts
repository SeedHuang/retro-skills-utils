/** JSON 读写单源：BOM 剥离 / 末尾换行 / 缺文件与坏文件三态。 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

/** 读 JSON 并剥 BOM；缺文件 / 坏 JSON 一律抛给调用方。 */
export function readJson<T = unknown>(p: string): T {
  return JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, '')) as T
}

/** 文件不存在给 null；坏 JSON 仍抛。 */
export function readJsonIf<T = unknown>(p: string): T | null {
  return existsSync(p) ? readJson<T>(p) : null
}

/** 不存在 / 坏 JSON / 不是文件都给 null。 */
export function readJsonSafe<T = unknown>(p: string): T | null {
  try {
    return readJsonIf<T>(p)
  } catch {
    return null
  }
}

/** 写 JSON：2 空格缩进 + 末尾换行。 */
export function writeJson(p: string, v: unknown): void {
  writeFileSync(p, `${JSON.stringify(v, null, 2)}\n`)
}
