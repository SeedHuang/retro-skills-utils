/** 时间纯函数：时长差、区间并集、文件名安全化。文件型打点 API 留在 retro-skills。 */

export interface Interval {
  startedAt?: string
  endedAt?: string
}

/** 毫秒差；任一时间非法或差值 ≤ 0 抛错。 */
export function durationMsOf(startedAt: string, finishedAt: string | Date = new Date()): number {
  const from = Date.parse(startedAt)
  const to = finishedAt instanceof Date ? finishedAt.getTime() : Date.parse(finishedAt)
  if (!Number.isFinite(from) || !Number.isFinite(to)) throw new Error('时间戳非法')
  if (to <= from) throw new Error('时间戳差值不为正')
  return to - from
}

/** Windows 路径安全化：':' → '~'，其余非法字符 → '_'。 */
export function safe(s: unknown): string {
  const t = String(s).replace(/:/g, '~').replace(/[^A-Za-z0-9._~-]/g, '_')
  return /^\.+$/.test(t) ? '_'.repeat(t.length) : t
}

/** 合并重叠区间的总毫秒数。 */
export function unionMs(intervals: Interval[]): number {
  const ranges = intervals
    .filter((x) => x.startedAt && x.endedAt)
    .map((x) => [Date.parse(x.startedAt as string), Date.parse(x.endedAt as string)] as [number, number])
    .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b) && b > a)
    .sort((x, y) => x[0] - y[0])
  let total = 0
  let cur: [number, number] | null = null
  for (const [a, b] of ranges) {
    if (!cur) cur = [a, b]
    else if (a <= cur[1]) cur[1] = Math.max(cur[1], b)
    else {
      total += cur[1] - cur[0]
      cur = [a, b]
    }
  }
  return cur ? total + cur[1] - cur[0] : 0
}
