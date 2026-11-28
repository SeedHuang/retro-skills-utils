/** Markdown 块构造与文档渲染。 */
import { code, hr } from './inline.js'
import { tableLines, type TableOptions } from './table.js'

export type Block =
  | { kind: 'h1' | 'h2' | 'h3' | 'para' | 'notes'; text: string }
  | { kind: 'bullets' | 'ordered'; items: string[] }
  | { kind: 'blank' }
  | { kind: 'raw'; lines: string[] }

export interface MdBuilder {
  toString(): string
  h1(text: unknown): MdBuilder
  h2(text: unknown): MdBuilder
  h3(text: unknown): MdBuilder
  para(text: unknown): MdBuilder
  notes(text: unknown): MdBuilder
  bullets(items: unknown[]): MdBuilder
  ordered(items: unknown[]): MdBuilder
  raw(lines: unknown[]): MdBuilder
  code(lang: unknown, value: unknown): MdBuilder
  hr(): MdBuilder
  blank(): MdBuilder
  table(opts: TableOptions): MdBuilder
}

const s = (v: unknown): string => String(v ?? '')
const list = (items: unknown[]): string[] => items.map(s)

export const h1 = (text: unknown): Block => ({ kind: 'h1', text: s(text) })
export const h2 = (text: unknown): Block => ({ kind: 'h2', text: s(text) })
export const h3 = (text: unknown): Block => ({ kind: 'h3', text: s(text) })
export const para = (text: unknown): Block => ({ kind: 'para', text: s(text) })
export const notes = (text: unknown): Block => ({ kind: 'notes', text: s(text) })
export const bullets = (items: unknown[]): Block => ({ kind: 'bullets', items: list(items) })
export const ordered = (items: unknown[]): Block => ({ kind: 'ordered', items: list(items) })
export const blank = (): Block => ({ kind: 'blank' })
export const raw = (lines: unknown[]): Block => ({ kind: 'raw', lines: list(lines) })

function expand(block: Block): string[] {
  switch (block.kind) {
    case 'h1':
      return [`# ${block.text}`]
    case 'h2':
      return [`## ${block.text}`]
    case 'h3':
      return [`### ${block.text}`]
    case 'para':
      return [block.text]
    case 'notes':
      return block.text.split('\n').map((t) => `> ${t}`)
    case 'bullets':
      return block.items.map((t) => `- ${t}`)
    case 'ordered':
      return block.items.map((t, i) => `${i + 1}. ${t}`)
    case 'blank':
      return ['']
    case 'raw':
      return block.lines
    default:
      throw new Error(`未知块类型 ${JSON.stringify((block as unknown as { kind?: string }).kind)}`)
  }
}

/** 按行展开后以 \n 连接；不自动加尾换行。 */
export function renderBlocks(blocks: Block[]): string {
  return blocks.flatMap(expand).join('\n')
}

/** 块数组 → 文档字符串；有内容时末尾恰一个 \n，空数组返回 ''。 */
export function renderDocument(blocks: Block[]): string {
  const out = renderBlocks(blocks)
  return out === '' ? '' : `${out.replace(/\n+$/, '')}\n`
}

/** 链式文档构造；空行仍需显式 .blank()。 */
export function md(): MdBuilder {
  const blocks: Block[] = []
  let api!: MdBuilder
  const push = (block: Block): MdBuilder => {
    blocks.push(block)
    return api
  }
  api = {
    toString: () => renderDocument(blocks),
    h1: (text) => push(h1(text)),
    h2: (text) => push(h2(text)),
    h3: (text) => push(h3(text)),
    para: (text) => push(para(text)),
    notes: (text) => push(notes(text)),
    bullets: (items) => push(bullets(items)),
    ordered: (items) => push(ordered(items)),
    raw: (lines) => push(raw(lines)),
    code: (lang, value) => push({ kind: 'raw', lines: code(lang, value).split('\n') }),
    hr: () => push({ kind: 'raw', lines: [hr()] }),
    blank: () => push(blank()),
    table: (opts) => push(raw(tableLines(opts))),
  }
  return api
}
