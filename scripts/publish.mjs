/** 发布前先确保 npmjs 登录态：已登录直接发，未登录先 npm login；--check 只检查不发布。 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
const registry = pkg.publishConfig?.registry ?? 'https://registry.npmjs.org'
const shell = process.platform === 'win32'

/** stdio 继承：npm login 的浏览器授权与 OTP 提示要直接透到终端。 */
const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit', shell })

function whoami() {
  const r = spawnSync('npm', ['whoami', '--registry', registry], { encoding: 'utf8', shell })
  const user = (r.stdout ?? '').trim()
  return r.status === 0 && user !== '' ? user : null
}

const checkOnly = process.argv.includes('--check')
let user = whoami()

if (user) {
  console.log(`已登录 ${registry}：${user}，跳过 npm login`)
} else {
  console.log(`未登录 ${registry}`)
  if (checkOnly) process.exit(1)
  const login = run('npm', ['login', '--registry', registry])
  if (login.status !== 0) {
    console.error('npm login 未完成，已终止发布')
    process.exit(login.status ?? 1)
  }
  user = whoami()
  if (!user) {
    console.error(`登录后仍无法认证 ${registry}，已终止发布`)
    process.exit(1)
  }
  console.log(`登录成功：${user}`)
}

if (checkOnly) process.exit(0)

const scope = pkg.name.startsWith('@') ? pkg.name.slice(1).split('/')[0] : ''
if (scope && user !== scope) console.warn(`注意：当前账号是 ${user}，scope 是 @${scope}，发布需要该 scope/组织的权限`)

const publish = run('pnpm', ['publish', '--access', 'public', ...process.argv.slice(2).filter((a) => a !== '--check')])
process.exit(publish.status ?? 1)
