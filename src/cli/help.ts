/** 人读 help：从 CommandSpec 生成。 */
import type { CommandSpec } from './spec.js'

export function renderHelp(spec: CommandSpec): string {
  const lines = [ `${spec.group} ${spec.name}`, `  ${spec.description}`, '', '用法', `  ${spec.group} ${spec.name} [选项]`, '', '参数' ]
  if (spec.params.length === 0) lines.push('  （无）')
  for (const p of spec.params) {
    const flag = p.type === 'boolean' ? `--${p.name}` : `--${p.name} <${p.type}>`
    const bits = [p.required ? '必填' : '可选']
    if (p.default !== undefined) bits.push(`默认：${String(p.default)}`)
    if (p.enum && p.enum.length > 0) bits.push(`可选值：${p.enum.join(' / ')}`)
    lines.push(`  ${flag}  ${p.description}（${bits.join('；')}）`)
  }
  lines.push('', '返回', `  ${spec.returns.type}${spec.returns.example ? `  例：${spec.returns.example}` : ''}`)
  lines.push('', '退出码')
  for (const [code, text] of Object.entries(spec.exitCodes)) lines.push(`  ${code} = ${text}`)
  lines.push('', '示例')
  for (const ex of spec.examples) lines.push(`  ${ex}`)
  return lines.join('\n')
}
