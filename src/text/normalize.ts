/** 文本归一：BOM 剥离与换行统一。 */

export const stripBom = (text: unknown): string => String(text ?? '').replace(/^\uFEFF/, '')

export const toLf = (text: unknown): string => String(text ?? '').replace(/\r\n?/g, '\n')

/** 去 BOM + CRLF/CR → LF；行号口径固定为 1-based 物理行。 */
export const normalizeText = (text: unknown): string => toLf(stripBom(text))
