/** Markdown 行内元素。 */
import { RenderError } from './errors.js'

const s = (v: unknown): string => String(v ?? '')

export const text = (x: unknown): string => s(x)
export const bold = (x: unknown): string => `**${s(x)}**`
export const italic = (x: unknown): string => `*${s(x)}*`
export const inlineCode = (x: unknown): string => {
  const v = s(x)
  return v.includes('`') ? `\`\` ${v} \`\`` : `\`${v}\``
}

export function link(label: unknown, url: unknown): string {
  const l = s(label)
  const u = s(url)
  if (l.includes(']') || u.includes(')') || /[\r\n]/.test(u)) {
    throw new RenderError('INLINE_LINK', 'link 标签含 ] 或 URL 含 ) / 换行')
  }
  return `[${l}](${u})`
}

export function code(lang: unknown, value: unknown): string {
  const v = s(value)
  if (/(^|\n)\s*(`{3,}|~{3,})/.test(v)) throw new RenderError('CODE_FENCE', 'code 内容含围栏行')
  return `\`\`\`${s(lang)}\n${v}\n\`\`\``
}

export const hr = (): string => '---'
