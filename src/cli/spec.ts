/** 命令自描述契约。 */

export type ParamType = 'string' | 'number' | 'boolean' | 'path' | 'json'
export type ReturnType = 'text' | 'markdown' | 'json' | 'void'
export type SideEffects = 'read' | 'write'

export interface CommandParam {
  name: string
  type: ParamType
  required: boolean
  default?: unknown
  enum?: string[]
  description: string
}

export interface CommandReturns {
  type: ReturnType
  schema?: object
  example?: string
}

export interface CommandSpec {
  group: string
  name: string
  description: string
  params: CommandParam[]
  returns: CommandReturns
  exitCodes: Record<number, string>
  examples: string[]
  sideEffects: SideEffects
}

const PARAM_TYPES = new Set<ParamType>(['string', 'number', 'boolean', 'path', 'json'])
const RETURN_TYPES = new Set<ReturnType>(['text', 'markdown', 'json', 'void'])
const SIDE_EFFECTS = new Set<SideEffects>(['read', 'write'])

/** 返回缺失/非法字段；空数组表示合格。 */
export function validateSpec(spec: CommandSpec): string[] {
  const errors: string[] = []
  if (!spec.group?.trim()) errors.push('group 不能为空')
  if (!spec.name?.trim()) errors.push('name 不能为空')
  if (!spec.description?.trim()) errors.push('description 不能为空')
  if (!Array.isArray(spec.params)) {
    errors.push('params 必须是数组')
  } else {
    for (const p of spec.params) {
      if (!p.name?.trim()) errors.push('param.name 不能为空')
      if (!PARAM_TYPES.has(p.type)) errors.push(`param ${p.name} 的 type 非法：${p.type}`)
      if (typeof p.required !== 'boolean') errors.push(`param ${p.name} 的 required 必须是布尔`)
      if (!p.description?.trim()) errors.push(`param ${p.name} 的 description 不能为空`)
      if (p.enum !== undefined && (!Array.isArray(p.enum) || p.enum.length === 0)) errors.push(`param ${p.name} 的 enum 必须是非空数组`)
    }
  }
  if (!RETURN_TYPES.has(spec.returns?.type)) errors.push(`returns.type 非法：${spec.returns?.type}`)
  if (!spec.exitCodes || ![0, 1, 2].every((c) => String(spec.exitCodes[c] ?? '').trim())) {
    errors.push('exitCodes 必须包含 0 / 1 / 2')
  }
  if (!Array.isArray(spec.examples) || spec.examples.length === 0) errors.push('examples 不能为空')
  if (!SIDE_EFFECTS.has(spec.sideEffects)) errors.push(`sideEffects 非法：${spec.sideEffects}`)
  return errors
}
