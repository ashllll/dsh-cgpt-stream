# 贡献与推送

本仓库是 DSH 的第三方插件包，不是 DeepSeek Harness 核心仓库。贡献和发布遵循 [DSH 官方开发要求](https://github.com/deepseek-ai/deepseek-harness/blob/master/AGENTS.md)、[推送前检查](https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/skills/dsh-pre-push-checks/SKILL.md) 和 [插件发布文档](https://deepseek-harness.github.io/deepseek-harness/develop/basic/publish.md)。DSH 核心仓库目前不接受外部 PR；本仓库的改动提交到本仓库，并保留 GitHub `dsh-plugin` topic。

## 推送前

先确认分支、工作区和实际改动范围：

```sh
git status --short --branch
git rev-parse --show-toplevel
git diff --check
```

只运行与改动相关的检查；失败时先修复，不要推送后等待 CI 兜底。

| 改动范围 | 必需检查 |
| --- | --- |
| 仅文档、代理配置或 CI 配置 | `git diff --check` |
| `src/*.js`、`src/styles.css`、`build.mjs`、`package.json` 或 `client.js` | 下列测试、构建产物和打包检查 |
| 用户可见 UI | 上述检查，外加虚拟 DSH 或真实 DSH 中的受影响界面验证；测试通过不等于视觉验收 |

```sh
cd plugins/dsh-cgpt-stream
npm ci
npm test
git diff --exit-code -- client.js index.js src/generated/library.js
npm pack --dry-run --ignore-scripts
```

`npm test` 会重建 Host 与 Client 产物并运行冒烟断言和真实 OpenUI 渲染断言。`client.js`、`index.js` 和 `src/generated/library.js` 都是随仓库和 npm 包发布的已构建产物；源码、依赖或构建脚本变化后必须提交重建结果，CI 会拒绝未提交的构建差异。

## 提交与推送

1. 正常提交，检查提交内容只包含本次任务的文件。
2. 普通推送直接执行 `git push origin <branch>`。
3. 推送后确认远端引用与本地一致：

```sh
git rev-parse HEAD
git rev-parse origin/$(git branch --show-current)
```

4. 如果提交了 PR，读取远端检查状态；`pending` 必须报告为 pending，不能当成通过：

```sh
gh pr checks
```

## 历史重写

rebase 是默认刷新方式。重写已推送分支前，先获取远端并记录目标分支的精确 OID；推送时必须使用带该 OID 的 lease，禁止裸 `--force`：

```sh
git fetch origin main
git rev-parse origin/main
git rebase origin/main
git push --force-with-lease=main:<observed-oid> origin main
```

重写推送后重新确认远端 HEAD，并重新检查 PR 的审批、可合并性和 CI 状态；旧提交哈希和旧行号不再代表当前状态。

## 版本与发布

- `engines.dsh` 必须与已验证的 DSH 版本范围一致；扩大兼容范围前先在对应 DSH 版本中验证。
- 发布前更新 `plugins/dsh-cgpt-stream/package.json` 的版本，运行上述完整检查并提交。
- 使用 `v<version>` 标签触发 CI；工作流会在 Node 24 上重新测试并上传 `.tgz` 构建产物。
- 当前仓库不配置自动 `npm publish`。发布产物由维护者手动校验、创建 GitHub Release 并附加 tarball，避免在包尚未正式发布时引入注册表凭据。

## 仓库保护要求

维护者应在 GitHub 的 `main` 分支保护设置中要求 PR、至少一个批准、线性历史和必需的 `CI / Node 24` 检查，并禁用强制推送。CI 工作流只使用 `contents: read` 权限，不保存 checkout 凭据。
