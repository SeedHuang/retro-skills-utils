/** Markdown 表格渲染。 */
import { RenderError } from './errors.js'
import { escapeCell, splitRow } from './rows.js'

export type Align = 'left' | 'center' | 'right' | 'default'

export interface TableOptions {
  headers: string[]
  rows?: unknown[][]
  align?: Align[]
  sep?: 'compact' | 'spaced'
}

const ALIGNS: Record<Align, string> = {
  left: ':---',
  center: ':---:',
  right: '---:',
  default: '---',
}

const cellOf = (c: unknown): string =>
  c && typeof c === 'object' && 'raw' in c ? String((c as { raw: unknown }).raw) : escapeCell(c)

/** 表格 → 字符串（末尾单换行）；表头/数据行恒带空格，sep 只影响分隔行。 */
export function table({ headers, rows = [], align = [], sep = 'compact' }: TableOptions): string {
  if (!Array.isArray(headers) || headers.length === 0) throw new RenderError('TABLE_HEADERS', 'headers 必须是非空数组')
  if (!Array.isArray(align)) throw new RenderError('TABLE_ALIGN', 'align 必须是数组')
  const width = headers.length
  const sepCells = Array.from({ length: width }, (_, i) => {
    const k = align[i] ?? 'default'
    if (!(k in ALIGNS)) throw new RenderError('TABLE_ALIGN', `align[${i}] 非法：${k}`)
    return ALIGNS[k]
  })
  const rowLine = (cells: string[]) => `| ${cells.join(' | ')} |`
  const sepLine = (cells: string[]) => (sep === 'compact' ? `|${cells.join('|')}|` : `| ${cells.join(' | ')} |`)
  const lines = [rowLine(headers.map((h) => escapeCell(h))), sepLine(sepCells)]
  for (const [i, row] of rows.entries()) {
    if (!Array.isArray(row) || row.length !== width) {
      throw new RenderError('TABLE_WIDTH', `第 ${i + 1} 行列数 ${Array.isArray(row) ? row.length : '非数组'} ≠ 表头 ${width}`)
    }
    const rendered = rowLine(row.map(cellOf))
    if (splitRow(rendered).length !== width) {
      throw new RenderError('TABLE_RAW_PIPE', `第 ${i + 1} 行含裸竖线，列数 ${splitRow(rendered).length} ≠ ${width}`)
    }
    lines.push(rendered)
  }
  return `${lines.join('\n')}\n`
}

/** 文本 → 行数组：CRLF/CR→LF、去尾空白、空串→[]。 */
export function toLines(text: unknown): string[] {
  const str = String(text ?? '').replace(/\r\n?/g, '\n').trimEnd()
  return str === '' ? [] : str.split('\n')
}

export const tableLines = (opts: TableOptions): string[] => toLines(table(opts))

export function renderTableLines(
  headers: string[],
  rows: unknown[][],
  opts: Partial<Omit<TableOptions, 'headers' | 'rows'>> = {},
): string[] {
  return tableLines({ headers, rows, ...opts })
}
