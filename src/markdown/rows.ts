/** Markdown 行解析：表格单元格切分、转义、围栏掩码。 */

export interface ParseTableRowsOptions {
  headerFirstCell?: string
  minCells?: number
}

export interface FenceMask {
  mask: boolean[]
  unclosedLine: number
}

/** 可转义字符集：CommonMark 只对 ASCII 标点生效，`\U` 这类保持原样。 */
const ESCAPABLE_RE = /[!-/:-@[-`{-~]/

/**
 * 表格行切分：代码跨度内的竖线与反斜杠是字面量；跨度外的 `\|` 才是转义竖线。
 */
export function splitRow(line: string): string[] {
  let s = line.trim()
  if (s.charAt(0) === '|') s = s.slice(1)
  const cells: string[] = []
  let cur = ''
  let i = 0
  let ticks = 0
  while (i < s.length) {
    const ch = s.charAt(i)
    if (ticks > 0) {
      if (ch === '`') {
        let n = 0
        while (s.charAt(i + n) === '`') n += 1
        if (n === ticks) ticks = 0
        cur += '`'.repeat(n)
        i += n
        continue
      }
      cur += ch
      i += 1
      continue
    }
    if (ch === '\\' && i + 1 < s.length && ESCAPABLE_RE.test(s.charAt(i + 1))) {
      cur += s.charAt(i + 1)
      i += 2
      continue
    }
    if (ch === '`') {
      let n = 0
      while (s.charAt(i + n) === '`') n += 1
      ticks = n
      cur += '`'.repeat(n)
      i += n
      continue
    }
    if (ch === '|') {
      cells.push(cur.trim())
      cur = ''
      i += 1
      continue
    }
    cur += ch
    i += 1
  }
  cells.push(cur.trim())
  if (cells.length > 1 && cells[cells.length - 1] === '' && s.endsWith('|')) cells.pop()
  return cells
}

/** 表格数据行解析：跳过非表格行、列数不足的行、表头行与分隔行。 */
export function parseTableRows(text: string, { headerFirstCell, minCells = 1 }: ParseTableRowsOptions = {}): string[][] {
  const rows: string[][] = []
  for (const line of text.split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) continue
    const cells = splitRow(line)
    if (cells.length < minCells) continue
    if (headerFirstCell !== undefined && cells[0] === headerFirstCell) continue
    if (/^:?-{2,}:?$/.test(cells[0] ?? '')) continue
    rows.push(cells)
  }
  return rows
}

/** 单元格转义（splitRow 的逆）：换行压成 <br>；反斜杠双写；竖线与反引号加反斜杠。 */
export function escapeCell(v: unknown): string {
  return String(v ?? '—')
    .replace(/\r\n|\r|\n/g, '<br>')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/`/g, '\\`')
}

/** 围栏识别：4 空格缩进的 ``` 仍按围栏处理。 */
export const FENCE_RE = /^\s*(`{3,}|~{3,})/

/** 围栏掩码：mask[i] 为 true 表示第 i 行在围栏内部（围栏分隔行本身不算内部）。 */
export function fenceMask(lines: string[]): FenceMask {
  const mask = new Array<boolean>(lines.length).fill(false)
  let open = -1
  let openChar = ''
  let openLen = 0
  for (let i = 0; i < lines.length; i += 1) {
    const m = FENCE_RE.exec(lines[i] ?? '')
    if (!m) {
      if (open >= 0) mask[i] = true
      continue
    }
    const fence = m[1] ?? ''
    if (open < 0) {
      open = i
      openChar = fence.charAt(0)
      openLen = fence.length
    } else if (fence.charAt(0) === openChar && fence.length >= openLen) {
      open = -1
      openChar = ''
      openLen = 0
    } else {
      mask[i] = true
    }
  }
  return { mask, unclosedLine: open >= 0 ? open + 1 : 0 }
}
