/** 统一 CLI 运行器：--help 优先、--json 信封、退出码。 */
import { fail, parseFlags } from './args.js'
import { failEnvelope, ok } from './envelope.js'
import { renderHelp } from './help.js'
import type { CommandSpec } from './spec.js'

export interface RunResult<T = unknown> {
  code?: number
  data?: T
  warnings?: string[]
}

export interface RunContext {
  values: Record<string, unknown>
  json: boolean
  argv: string[]
}

export type Handler<T = unknown> = (ctx: RunContext) => RunResult<T> | Promise<RunResult<T>>

/** 返回进程退出码；不调用 process.exit。 */
export async function runCli<T = unknown>(spec: CommandSpec, handler: Handler<T>, argv: string[] = process.argv.slice(2)): Promise<number> {
  if (argv.includes('--help')) {
    console.log(renderHelp(spec))
    return 0
  }
  const json = argv.includes('--json')
  try {
    const booleanFlags = spec.params.filter((p) => p.type === 'boolean').map((p) => p.name)
    const values = parseFlags(argv.filter((a) => a !== '--json'), { booleanFlags })
    for (const p of spec.params) {
      if (values[p.name] === undefined && p.default !== undefined) values[p.name] = p.default
      if (p.required && values[p.name] === undefined) throw fail(2, `必须给 --${p.name}`, 'USAGE')
      if (p.enum && values[p.name] !== undefined && !p.enum.includes(String(values[p.name]))) {
        throw fail(2, `--${p.name} 必须是 ${p.enum.join(' / ')} 之一`, 'USAGE')
      }
    }
    const result = await handler({ values, json, argv })
    const code = result?.code ?? 0
    const data = result?.data
    if (json) {
      console.log(JSON.stringify(spec.returns.type === 'void' ? ok(null) : ok(data, result?.warnings ?? [])))
    }
    return code
  } catch (e) {
    const err = e as { exitCode?: number; code?: string; message?: string }
    const code = err.exitCode ?? 1
    if (json) {
      console.log(JSON.stringify(failEnvelope(err.code ?? (code === 2 ? 'USAGE' : 'ERROR'), [{ message: err.message ?? String(e) }])))
    } else {
      console.error(err.message ?? String(e))
    }
    return code
  }
}
