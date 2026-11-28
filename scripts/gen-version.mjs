/** 从 package.json 的 version 生成 src/version.ts；内容未变则不写，避免无谓重建。 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
if (typeof pkg.version !== 'string' || pkg.version === '') throw new Error('package.json 缺 version')

const out = new URL('../src/version.ts', import.meta.url)
const content = `/** 由 scripts/gen-version.mjs 从 package.json 生成，勿手改。 */\nexport const VERSION = ${JSON.stringify(pkg.version)}\n`
if (!existsSync(out) || readFileSync(out, 'utf8') !== content) writeFileSync(out, content)
