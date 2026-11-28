import { afterEach, describe, expect, it, vi } from 'vitest'
import { fail, need, parseFlags, parseJsonFlag } from '../src/cli/args.js'
import { failEnvelope, ok } from '../src/cli/envelope.js'
import { renderHelp } from '../src/cli/help.js'
import { runCli } from '../src/cli/run.js'
import { validateSpec, type CommandSpec } from '../src/cli/spec.js'

const logs: string[] = []
const spy = () => vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => { logs.push(args.map(String).join(' ')) })

const spec: CommandSpec = {
  group: 'demo',
  name: 'run',
  description: '演示命令',
  params: [{ name: 'x', type: 'string', required: true, description: '输入' }],
  returns: { type: 'json', example: '{"x":"1"}' },
  exitCodes: { 0: '成功', 1: '失败', 2: '用法错' },
  examples: ['demo run --x 1'],
  sideEffects: 'read',
}

afterEach(() => {
  vi.restoreAllMocks()
  logs.length = 0
})

describe('cli/args', () => {
  it('fail sets exitCode and code', () => {
    const e = fail(2, 'bad', 'USAGE')
    expect(e.exitCode).toBe(2)
    expect(e.code).toBe('USAGE')
  })

  it('need throws for missing flags', () => {
    expect(() => need({}, ['x'])).toThrow('必须给 --x')
  })

  it('parseFlags handles booleans and repeatable flags', () => {
    expect(parseFlags(['--a', '1', '--b', '2', '--b', '3'], { repeatable: ['b'] })).toEqual({ a: '1', b: ['2', '3'] })
    expect(parseFlags(['--v'], { booleanFlags: ['v'] })).toEqual({ v: true })
    expect(() => parseFlags(['x'])).toThrow('未知参数：x')
    expect(() => parseFlags(['--a'])).toThrow('--a 缺值')
  })

  it('parseJsonFlag rejects bad JSON', () => {
    expect(() => parseJsonFlag('{', 'x')).toThrow('--x 不是合法 JSON')
  })
})

describe('cli/spec + help', () => {
  it('accepts a valid spec and reports missing fields', () => {
    expect(validateSpec(spec)).toEqual([])
    const bad = { ...spec, exitCodes: {}, examples: [] }
    expect(validateSpec(bad)).toEqual(['exitCodes 必须包含 0 / 1 / 2', 'examples 不能为空'])
  })

  it('renders human help with params and exit codes', () => {
    const text = renderHelp(spec)
    expect(text).toContain('用法')
    expect(text).toContain('--x <string>')
    expect(text).toContain('退出码')
    expect(text).toContain('demo run --x 1')
  })
})

describe('cli/run', () => {
  it('--help wins over --json and does not call the handler', async () => {
    spy()
    let called = 0
    const code = await runCli(spec, () => { called += 1; return { data: {} } }, ['--help', '--json'])
    expect(code).toBe(0)
    expect(called).toBe(0)
    expect(logs.join('\n')).toContain('用法')
  })

  it('--json + usage error emits USAGE envelope and exit 2', async () => {
    spy()
    const code = await runCli(spec, () => ({ data: {} }), ['--json'])
    expect(code).toBe(2)
    expect(JSON.parse(logs[0] ?? '{}')).toMatchObject({ ok: false, code: 'USAGE' })
  })

  it('--json wraps handler data in the OK envelope', async () => {
    spy()
    const code = await runCli(spec, ({ values }) => ({ data: { x: values.x } }), ['--json', '--x', '1'])
    expect(code).toBe(0)
    expect(JSON.parse(logs[0] ?? '{}')).toEqual({ ok: true, code: 'OK', data: { x: '1' }, warnings: [] })
  })

  it('void commands emit data:null under --json', async () => {
    spy()
    const voidSpec: CommandSpec = { ...spec, returns: { type: 'void' } }
    const code = await runCli(voidSpec, () => ({ data: { ignored: true } }), ['--json', '--x', '1'])
    expect(code).toBe(0)
    expect(JSON.parse(logs[0] ?? '{}')).toEqual({ ok: true, code: 'OK', data: null, warnings: [] })
  })

  it('fills declared defaults when the flag is absent', async () => {
    spy()
    const defaultSpec: CommandSpec = { ...spec, params: [...spec.params, { name: 'n', type: 'number', required: false, default: 5, description: '数' }] }
    const code = await runCli(defaultSpec, ({ values }) => ({ data: values }), ['--json', '--x', '1'])
    expect(code).toBe(0)
    expect(JSON.parse(logs[0] ?? '{}').data).toEqual({ x: '1', n: 5 })
  })

  it('--help does not call a write handler', async () => {
    spy()
    const writeSpec: CommandSpec = { ...spec, sideEffects: 'write' }
    let called = 0
    await runCli(writeSpec, () => { called += 1; return {} }, ['--help'])
    expect(called).toBe(0)
  })

  it('envelope helpers keep the stable shape', () => {
    expect(ok({ a: 1 })).toEqual({ ok: true, code: 'OK', data: { a: 1 }, warnings: [] })
    expect(failEnvelope('USAGE', [{ message: 'bad' }])).toEqual({ ok: false, code: 'USAGE', errors: [{ message: 'bad' }] })
  })
})
