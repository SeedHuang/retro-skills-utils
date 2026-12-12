# retro-skills-utils

retro-skills 的共享工具库：TypeScript + ESM + 子路径导出，供 retro-skills、scs 及其他项目按需引用。

## 开发

```bash
npm install
npm run build
npm test
```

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

## 发布

```bash
npm run publish:check    # 只检查 npmjs 登录态
npm run publish:public   # 已登录直接发布，未登录先走 npm login
```

## 约束

- 只放函数：不放 CLI、不放项目默认值、不放顶层副作用。
- `sideEffects: false`；命名导出优先。
- 不 import retro-skills 或 scs。
