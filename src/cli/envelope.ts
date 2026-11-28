/** 运行期 JSON 信封。 */

export interface EnvelopeError {
  path?: string
  message: string
}

export interface Envelope<T = unknown> {
  ok: boolean
  code: string
  data?: T
  warnings?: string[]
  errors?: EnvelopeError[]
}

export function ok<T>(data: T, warnings: string[] = []): Envelope<T> {
  return { ok: true, code: 'OK', data, warnings }
}

export function failEnvelope(code: string, errors: EnvelopeError[]): Envelope<never> {
  return { ok: false, code, errors }
}
