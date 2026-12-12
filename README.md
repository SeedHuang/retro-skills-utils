# retro-skills-utils

retro-skills 的共享工具库：TypeScript + ESM + 子路径导出，供 retro-skills、scs 及其他项目按需引用。

- 包名：`@seedhuang/retro-skills-utils`
- 运行环境：Node >= 20，仅 ESM
- 许可证：MIT

## 开发

```bash
npm install
npm run build
npm test
npm run test:linux   # 在 Linux 容器里跑同一套测试（需要 Docker）
npm run verify       # typecheck + 本机测试 + Linux 容器测试
```

`src/version.ts` 由 `gen:version` 从 `package.json.version` 生成，已加入 `.gitignore`；`prebuild` / `pretypecheck` / `pretest` 会自动执行它，不要手改。

`test:linux` 做的事：把仓库白名单（`package.json`、`package-lock.json`、`tsconfig*.json`、`src`、`test`、`scripts`）复制到系统临时目录 → 在 `node:22-slim` 容器里执行 `npm ci && npm test` → 删除临时目录。它不挂载工作区，所以不会用 Linux 版依赖覆盖本地 `node_modules`。

- 换 Node 版本：bash 用 `RSU_NODE_IMAGE=node:24-slim npm run test:linux`，PowerShell 用 `$env:RSU_NODE_IMAGE='node:24-slim'; npm run test:linux`
- 容器内 `npm ci` 的 registry 跟随本机 `npm config get registry`
- Docker 未安装或未启动时直接报错退出，且不创建临时目录

## 平台支持

| 平台 | 验证方式 | 状态 |
|------|----------|------|
| Windows | `npm test`（本机 Node） | 已通过 |
| Linux | `npm run test:linux`（Docker） | 已通过 |
| macOS | — | 未验证 |

未接 GitHub Actions：跨平台验证依赖上面两条本地命令，发布前跑一次 `npm run verify` 即可覆盖 Windows + Linux。

## 本地引用

开发期在消费方 `package.json` 中：

```json
{
  "dependencies": {
    "@seedhuang/retro-skills-utils": "file:../retro-skills-utils"
  }
}
```

发布 npm 后只把 `file:../retro-skills-utils` 改成版本号，业务 import `@seedhuang/retro-skills-utils/...` 不变。

## 子路径

已导出的公开子路径：

- `markdown` / `markdown/rows` / `markdown/table` / `markdown/blocks` / `markdown/inline` / `markdown/errors`
- `fs/json` / `fs/atomic-write` / `text/normalize`
- `cli/args` / `cli/spec` / `cli/help` / `cli/envelope` / `cli/run`
- `diff` / `timing`

根入口只导出 `VERSION`（构建期由 `package.json.version` 注入）。新增模块时同时在 `package.json` 的 `exports` 中登记。

```js
import { md } from '@seedhuang/retro-skills-utils/markdown'
```

## 发布

```bash
npm run publish:check    # 只检查 npmjs 登录态
npm run publish:public   # 已登录直接发布，未登录先走 npm login
npm run release          # = npm publish，发布前自动跑 prepublishOnly
```

- `prepublishOnly` = `npm run verify`：typecheck + 本机测试 + Linux 容器测试，任一失败即中止发布；build 由 `prepare` 在打包前完成（发布机需要有 Docker）
- 目标 registry 与访问级别由 `publishConfig` 固定：`https://registry.npmjs.org` + `public`
- 账号开启 2FA 时需一次性验证码：`npm run publish:public -- --otp 123456`（`npm publish` 会在交互终端提示输入）
- 发布要求工作区干净（pnpm 会检查 git），且版本号未被占用；发新版本先 `npm version patch`

## 约束

- 只放函数：不放 CLI、不放项目默认值、不放顶层副作用。
- `sideEffects: false`；命名导出优先。
- 不 import retro-skills 或 scs。

## 许可证

MIT，见 [LICENSE](./LICENSE)。
