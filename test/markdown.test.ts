import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { h1, para, bullets, ordered, notes, blank, raw, renderDocument, md } from '../src/markdown/blocks.js'
import { table, tableLines, toLines, type TableOptions } from '../src/markdown/table.js'
import { splitRow, fenceMask } from '../src/markdown/rows.js'
import { text, bold, italic, inlineCode, link, code } from '../src/markdown/inline.js'
import { RenderError } from '../src/markdown/errors.js'

const fixture = JSON.parse(readFileSync(new URL('./fixtures/markdown-baseline.json', import.meta.url), 'utf8')) as {
  document: string
  tableSpaced: string
  tableCompact: string
  tableLines: string[]
  inline: Record<string, string>
  md: string
}

const blocks = [h1('标题'), para('正文'), bullets(['a', 'b']), ordered(['x', 'y']), notes('注'), blank(), raw(['raw1', 'raw2'])]
const tableOpts: TableOptions = {
  headers: ['项', '证据'],
  rows: [
    ['A|B', 'c\\d'],
    ['`x`', '第一行\n第二行'],
  ],
  align: ['left', 'center'],
}

describe('markdown compatibility', () => {
  it('renders documents byte-identically', () => {
    expect(renderDocument(blocks)).toBe(fixture.document)
  })

  it('renders tables byte-identically', () => {
    expect(table({ ...tableOpts, sep: 'spaced' })).toBe(fixture.tableSpaced)
    expect(table({ ...tableOpts, sep: 'compact' })).toBe(fixture.tableCompact)
    expect(tableLines({ ...tableOpts, sep: 'spaced' })).toEqual(fixture.tableLines)
  })

  it('renders inline helpers byte-identically', () => {
    expect({
      text: text('a'),
      bold: bold('b'),
      italic: italic('c'),
      inlineCode: inlineCode('d'),
      link: link('l', 'u'),
      code: code('js', 'x'),
      hr: '---',
    }).toEqual(fixture.inline)
  })

  it('renders md() byte-identically', () => {
    expect(md().h1('T').para('P').table(tableOpts).toString()).toBe(fixture.md)
  })
})

describe('markdown invariants', () => {
  it('splitRow and escapeCell are inverse for the fixture', () => {
    const lines = tableLines({ ...tableOpts, sep: 'spaced' })
    expect(splitRow(lines[0] ?? '')).toEqual(['项', '证据'])
    expect(splitRow(lines[2] ?? '')).toEqual(['A|B', 'c\\d'])
    expect(splitRow(lines[3] ?? '')).toEqual(['`x`', '第一行<br>第二行'])
  })

  it('rejects invalid tables', () => {
    expect(() => table({ headers: [] })).toThrow(RenderError)
    expect(() => table({ headers: ['a', 'b'], rows: [['1']] })).toThrow(RenderError)
    expect(() => table({ headers: ['a'], align: ['middle' as never] })).toThrow(RenderError)
  })

  it('marks fenced lines', () => {
    const { mask, unclosedLine } = fenceMask(['```', 'x', '```', 'y'])
    expect(mask).toEqual([false, true, false, false])
    expect(unclosedLine).toBe(0)
  })

  it('keeps backslashes before non-punctuation in splitRow', () => {
    expect(splitRow('| C:\\Users | x |')).toEqual(['C:\\Users', 'x'])
    expect(splitRow('| a\\|b | c |')).toEqual(['a|b', 'c'])
  })

  it('prefixes every notes line with >', () => {
    expect(renderDocument([notes('a\nb')])).toBe('> a\n> b\n')
  })

  it('normalizes lone CR in toLines', () => {
    expect(toLines('a\rb')).toEqual(['a', 'b'])
  })
})
