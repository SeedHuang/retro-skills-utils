/** 在 Linux 容器里跑测试：先复制到临时目录再挂载，不碰本地 node_modules。 */
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const image = process.env.RSU_NODE_IMAGE ?? 'node:22-slim'
const entries = ['package.json', 'package-lock.json', 'tsconfig.json', 'tsconfig.build.json', 'src', 'test', 'scripts']
const shell = process.platform === 'win32'

const probe = spawnSync('docker', ['info'], { stdio: 'ignore' })
if (probe.error) {
  console.error('未找到 docker 命令：请先安装 Docker Desktop，并确认 docker 在 PATH 中。')
  process.exit(1)
}
if (probe.status !== 0) {
  console.error('Docker 未启动：请打开 Docker Desktop，等状态变成 Running 后重试。')
  process.exit(1)
}

const work = mkdtempSync(join(tmpdir(), 'rsu-linux-'))
let status = 1
try {
  for (const entry of entries) cpSync(join(root, entry), join(work, entry), { recursive: true })

  const registry = (spawnSync('npm', ['config', 'get', 'registry'], { encoding: 'utf8', shell }).stdout ?? '').trim() || 'https://registry.npmjs.org'
  console.log(`docker ${image} · registry ${registry}`)

  const script = `npm ci --no-audit --no-fund --registry=${registry} && npm test`
  status = spawnSync('docker', ['run', '--rm', '-v', `${work}:/w`, '-w', '/w', image, 'bash', '-lc', script], { stdio: 'inherit' }).status ?? 1
} finally {
  rmSync(work, { recursive: true, force: true })
}
process.exit(status)
