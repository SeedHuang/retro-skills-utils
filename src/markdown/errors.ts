/** 渲染错误：码值稳定，供下游判据与适配层映射。 */
export class RenderError extends Error {
  code: string

  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}
