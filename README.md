# dsh-cgpt-stream

[中文](#中文) | [English](#english)

一个 **DeepSeek Harness（DSH）第三方插件**，以 [OpenUI](https://openui.com/) 为核心设计：在 DSH 里实现类似 ChatGPT / Codex 的流式展示——逐字流式转录、推理与工具调用渲染、三种可切换视觉方案与齿轮设置面板；OpenUI 既渲染消息里的 `` ```openui `` 围栏，也用 `/openui` 命令生成可交互的图表、表格与卡片。

> 定位：基于 OpenUI 的 DSH 流式对话展示插件。样式、slot 顺序与调试出口仍按原型阶段对待；归属与是否并入正式插件由后续评审决定。

---

<a id="中文"></a>
## 中文

### 这个项目在做什么

DSH 是 all-plugin 的 Cordis agent harness。本仓库是插件包 `plugins/dsh-cgpt-stream`，以组合包（bundle）形式安装进 DSH profile，做三件事：

1. **流式对话视图**：注册「流式对话」`conversation.view` 标签页（排在「对话」之后、「轨迹」之前），直接读取宿主 `useChat` 快照，把会话渲染成 ChatGPT 风格的流式转录，提供 A/B/C 三套视觉与齿轮设置面板。
2. **OpenUI 卡片渲染**：主聊天与「流式对话」视图中的 `` ```openui `` / `` ```openui-lang ``（OpenUI Lang）围栏由插件接管并走官方 `@openuidev` 运行时（懒加载）；`` ```dsh-ui ``（JSON 卡片）在「流式对话」视图中渲染。
3. **OpenUI 生成式回答**：输入 `/openui <问题>`，Host 用当前会话模型生成 OpenUI Lang，经官方解析器校验后保存为 `openui_generate` 工具结果，由官方 Renderer 渲染成可交互卡片。

普通轮次只读：插件不向 DSH 会话自动发送消息，也不复制宿主的输入区与发送状态机；卡片草稿回填只在确认后写入当前空草稿。

### 实现了什么功能

**流式转录视图**

- 读取宿主快照：用户消息、助手流式文本、思考片段、工具调用与结果、中断、上下文压缩、token 用量。
- 复用宿主原生 composer：草稿、上传、发送、排队、停止全部由 DSH 负责；Markdown 走宿主共享渲染器。
- 三套视觉（`?cgpt=A|B|C`、原型条或 `sessionStorage` 切换）：

| 参数 | 风格 | 特征 |
| --- | --- | --- |
| `?cgpt=A` | ChatGPT 原生 | 748px、右对齐用户气泡、无头像、15.5px/1.75、绿色强调、hover 复制 |
| `?cgpt=B` | 终端密度 | 900px、等宽字体、左侧时间线、`›` 前缀、块状光标 |
| `?cgpt=C` | 卡片工作台 | 820px、每轮一张卡、头像、状态 chip、token 页脚 |

**设置面板与性能**

- 顶部齿轮面板即时开关：`dsh-ui` 卡片、OpenUI 卡片、草稿回填、长会话窗口化、复制按钮、工具调用、思考过程、token 用量；设置写入宿主 Host Config（volatile 字段）持久化。
- 增量投影：相同快照返回缓存，流式 token 只重投影未定稿行；长会话默认只挂载最近 80 行，按需加载更早消息。

**OpenUI 卡片与生成**

- `` ```openui `` 围栏与 `openui_generate` 工具结果都用官方 `Renderer` 渲染（运行时约 3.6MB，仅在出现 OpenUI 内容时懒加载）。
- 流式生成中的未闭合 `` ```openui `` 围栏由官方 `Renderer` 以 `isStreaming` 渐进渲染（标题显示生成状态、不提供复制部分源码）；落定后仍未闭合时显示「内容未完整」占位与原始代码。
- `/openui <问题>` 由 Host 命令门控：长度校验（默认上限 8000 字符）、入队、`agent/pre-step` 放行，主模型调用 `openui_generate` 工具生成；官方解析器校验失败时允许一次修复。
- 主聊天（`turnTail` 与 `conversation.chat.markdown.fence` 的 `openui` / `openui-lang` 层）与「流式对话」视图都渲染 OpenUI 卡片；卡片按钮/表单交互在本地执行，`@ToAssistant` 把建议问题填回 composer（前缀 `/openui `），不自动发送；卡片主题变量映射到宿主 token，宿主 `button` 重置样式下仍保留按钮文字颜色。
- `dsh-ui` JSON 卡片与 OpenUI 交互卡片支持草稿预览与确认后回填（宿主带修订号检查，不自动发送）。

**工程与安全约束**

- 错误隔离：视图有 ErrorBoundary，单个节点数据不合法时降级为空，不拖垮整个会话页。
- 安全渲染：不使用 `innerHTML`；链接只允许 `http(s)` / `mailto`；OpenUI Lang 由官方解析器与 Renderer 处理，不执行模型返回的任意 HTML/JS。
- 流式安全：未闭合围栏在流式生成中渐进渲染、落定仍未闭合时显示占位与原文；运行中的工具参数不 `JSON.parse`，落定后才展示结果。
- 样式隔离：选择器都在 `.cgpt-` 命名空间；OpenUI 卡片变量限定在 `.cgpt-openui`，主题色走 `--dsw-alias-*` token，深色模式跟随 `body[data-ds-dark-theme]`。

### 架构与构建

- **Host 半**（`src/host.js` → `index.js`）：schemastery `Config` 声明 8 个 volatile 开关供宿主设置服务校验与持久化；`/openui` 命令门控与 `openui_generate` 生成循环；注入 `llm`、`agentDefaultModel`。生成器调参键（provider/model/maxTokens/temperature/reasoningEffort/maxQuestionChars/promptSuffix）在 `cordis.patch.yml`，`null` 继承会话设置。
- **Client 半**（`src/00-head.js` … `src/50-view.js` → `client.js`）：加载器、快照投影、设置存储、围栏切分、卡片组件、工具行、消息渲染、OpenUI 官方运行时卡片、视图注册。`build.mjs` 用 esbuild 打包 Host 与 OpenUI 运行时，再把运行时懒加载嵌进 `client.js`；React/ReactDOM/JSX runtime 走宿主外部依赖。
- **构建产物随仓库发布**：`client.js`、`index.js` 与 `src/generated/library.js`（85 个官方组件的 Prompt/Schema）都是提交到仓库的产物，CI 校验其与源码同步。

### 开发、测试与 CI

~~~bash
npm ci
npm test          # build + 冒烟断言 + jsdom 真实渲染断言
npm run build     # 生成 OpenUI Prompt/Schema，打包 index.js 和 client.js
node --expose-gc test/bench.mjs 1000   # 增量投影与窗口渲染基准
~~~

- 测试两层：`test/smoke.mjs` 纯数据断言快照分组、增量投影、窗口化、围栏切分、设置、Host 生成流程并渲染整视图；`test/render.mjs` 在 jsdom 中用宿主 React 加载构建后的 `client.js`，用官方 Renderer 渲染真实 OpenUI 程序。
- CI（`.github/workflows/ci.yml`）在 Node 20/24 上跑 `npm ci` + `npm test`，校验构建产物与 lock 文件已跟踪且无差异，`npm pack` 内容检查；tag 推送时打包发布产物。
- 安装：`npm pack` 后 `dsh plugin --profile web add ./dsh-cgpt-stream-0.3.0.tgz`（`--profile web` 适用于官方网页版；桌面版 `desktop` profile 由应用独占管理，请在应用插件市场安装同一 tarball），或开发时 `dsh plugin add <目录>`。要求 DSH `>=0.2.2-rc.1 <0.3.0-0 || 0.3.0-rc.1`（见 `engines.dsh`）。卸载：`dsh plugin --profile web remove dsh-cgpt-stream`。

### 做了些什么（项目历程）

按 [PROJECT-CARDS.md](PROJECT-CARDS.md) 与提交历史：

1. **调研**：按 DSH 官方插件创作要求完成 DSH 0.2.2-rc.5 与 0.2.3-alpha.4 源码二次审核（`DSH_Source_Audit_0.2.3_alpha.4.md`、`research/`）。
2. **原型**：交付独立插件，虚拟 DSH 实测逐字流式、贴底/回底、工具参数、A/B/C、深色与窄屏。
3. **工程化**：按 DSH 官方要求配置 CI/CD 与推送规范，添加 `dsh-plugin` 仓库 topic 与 [dsh-plugin.org](https://dsh-plugin.org/) 收录授权。
4. **多轮优化**：死代码清理、复制逻辑去重、Markdown 记忆化、`fmtTime` 复用（300 条消息渲染 −42%）、增量投影与视口窗口化（每 token 渲染约 10 倍、未变化快照约 2900 倍提速，见插件 README 基准数据）。
5. **功能扩展**：`dsh-ui` JSON 卡片围栏、流式卡片预览与草稿确认回填、设置面板（Host Config 持久化）、插件列表元数据。
6. **OpenUI 集成**：从有界静态解析器切换为官方 `@openuidev` 运行时（围栏 + `openui_generate` 工具结果统一渲染），并加入 Host 侧 `/openui` 生成门控。

已完成真实宿主复验：DSH 0.3.0-rc.1 Web 宿主（隔离 `DSH_HOME`、合成 session 事件日志、Chrome）中，主聊天与「流式对话」视图都用官方 `Renderer` 渲染出 `BarChart`（主聊天 `openui` 围栏不再显示为代码块），点击 OpenUI 卡片 `@ToAssistant` 按钮会把 `/openui 查看收入明细` 填入宿主 composer 且不自动发送；真实模型驱动的 `/openui` 生成链路仍待有凭据环境复验。已验证与未验证清单见插件 [README](plugins/dsh-cgpt-stream/README.md)「已验证 / 未验证」一节。

### 仓库结构

~~~text
plugins/dsh-cgpt-stream/   插件本体（src/ 源码、构建产物、测试、locale）
.github/workflows/ci.yml   CI
research/                  DSH 源码审核研究
docs/agents/               代理协作约定（issue tracker、triage、领域文档）
PROJECT-CARDS.md           任务记录
CONTRIBUTING.md            贡献与推送规范
~~~

### 归属与许可

MIT（见 [LICENSE](LICENSE) 与 `plugins/dsh-cgpt-stream/NOTICE`）。Host 的 `/openui` 门控与生成循环参考 [dsh-openui-studio](https://github.com/zouyao-andy/dsh-openui-studio)（MIT）；OpenUI 来自 [thesysdev/openui](https://github.com/thesysdev/openui)（MIT）。本仓库是 DSH 第三方插件包，不是 DeepSeek Harness 核心仓库。

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

---

<a id="english"></a>
## English

### What this project is

DeepSeek Harness (DSH) is an all-plugin Cordis agent harness. This repository is the plugin package `plugins/dsh-cgpt-stream`, installed into a DSH profile as a bundle — an OpenUI-centric design bringing a ChatGPT / Codex-like streaming presentation to DSH. It does three things:

1. **Streaming conversation view**: registers the "Streaming chat" `conversation.view` tab (after "Conversation", before "Trace"), reads the host `useChat` snapshot, and renders the session as a ChatGPT-style streaming transcript with three visual variants and a gear settings panel.
2. **OpenUI card rendering**: `` ```openui `` / `` ```openui-lang `` (OpenUI Lang) fences in both the main chat and the "Streaming chat" view are taken over by the plugin and rendered through the official `@openuidev` runtime (lazy-loaded); `` ```dsh-ui `` (JSON cards) render in the "Streaming chat" view.
3. **OpenUI generative answers**: `/openui <question>` lets the host generate OpenUI Lang with the current session model, validated by the official parser and saved as an `openui_generate` tool result, rendered as interactive cards by the official Renderer.

Ordinary turns are read-only: the plugin never auto-sends into the DSH session and reuses the host composer and send state machine; card draft backfill writes into the current empty draft only after confirmation.

### What it implements

**Streaming transcript view**

- Reads the host snapshot: user messages, streaming assistant text, reasoning fragments, tool calls and results, interruptions, context compaction, token usage.
- Reuses the native composer (drafts, uploads, sending, queueing, stopping stay with DSH); Markdown goes through the host shared renderer.
- Three visual variants (`?cgpt=A|B|C`, prototype bar, or `sessionStorage`):

| Param | Style | Traits |
| --- | --- | --- |
| `?cgpt=A` | ChatGPT native | 748px, right-aligned user bubbles, no avatars, 15.5px/1.75, green accent, hover copy |
| `?cgpt=B` | Terminal density | 900px, monospace, left timeline, `›` prefixes, block cursor |
| `?cgpt=C` | Card workbench | 820px, one card per turn, avatars, status chips, token footer |

**Settings panel and performance**

- Gear panel toggles at once: `dsh-ui` cards, OpenUI cards, draft backfill, long-session windowing, copy buttons, tool calls, reasoning, token usage; settings persist through the host Host Config (volatile fields).
- Incremental projection: identical snapshots return cache, streamed tokens re-project only unsettled rows; long sessions mount the newest 80 rows by default with load-earlier.

**OpenUI cards and generation**

- `` ```openui `` fences and `openui_generate` tool results both render through the official `Renderer` (~3.6MB runtime, lazy-loaded only when OpenUI content appears).
- An unclosed `` ```openui `` fence renders progressively through the official `Renderer` with `isStreaming` while generated (header shows streaming state and omits partial-source copy); if still unclosed once settled, it shows the incomplete placeholder with raw source.
- `/openui <question>` is gated on the host: length check (8000 chars by default), enqueue, `agent/pre-step` pass-through; the main model calls the `openui_generate` tool, and one repair attempt is allowed when official parser validation fails.
- Both the main chat (`turnTail` plus the `openui` / `openui-lang` layers of `conversation.chat.markdown.fence`) and the "Streaming chat" view render OpenUI cards; card buttons/forms run locally and `@ToAssistant` fills the suggested question back into the composer (prefixed `/openui `) without auto-sending; card theme variables map to host tokens, and button text colors survive the host `button` reset.
- `dsh-ui` JSON cards and OpenUI interactive cards support draft preview and confirmed backfill (host revision-checked, never auto-sent).

**Engineering and safety constraints**

- Error isolation: the view has an ErrorBoundary; one malformed node degrades to empty instead of taking down the page.
- Safe rendering: no `innerHTML`; links allow only `http(s)` / `mailto`; OpenUI Lang is handled by the official parser and Renderer — arbitrary HTML/JS from the model is never executed.
- Streaming safety: unclosed fences render progressively while streaming and show a placeholder with raw source if settled incomplete; running tool arguments are never `JSON.parse`d before they settle.
- Style isolation: selectors live under the `.cgpt-` namespace; OpenUI card variables are scoped to `.cgpt-openui`, theme colors use `--dsw-alias-*` tokens, dark mode follows `body[data-ds-dark-theme]`.

### Architecture and build

- **Host half** (`src/host.js` → `index.js`): a schemastery `Config` declares the 8 volatile switches for the host settings service to validate and persist; the `/openui` command gate and `openui_generate` generation loop; injects `llm` and `agentDefaultModel`. Generator tuning keys (provider/model/maxTokens/temperature/reasoningEffort/maxQuestionChars/promptSuffix) live in `cordis.patch.yml`, where `null` inherits session settings.
- **Client half** (`src/00-head.js` … `src/50-view.js` → `client.js`): loader, snapshot projection, settings store, fence splitting, card components, tool rows, message rendering, official-runtime OpenUI cards, view registration. `build.mjs` bundles the host and the OpenUI runtime with esbuild and lazy-loads the runtime into `client.js`; React/ReactDOM/JSX runtime come from host externals.
- **Build artifacts ship with the repo**: `client.js`, `index.js` and `src/generated/library.js` (prompt/schema for 85 official components) are committed artifacts; CI verifies they stay in sync with sources.

### Development, tests and CI

~~~bash
npm ci
npm test          # build + smoke assertions + real jsdom render assertions
npm run build     # generate OpenUI prompt/schema, bundle index.js and client.js
node --expose-gc test/bench.mjs 1000   # incremental projection and windowing benchmark
~~~

- Two test layers: `test/smoke.mjs` asserts snapshot grouping, incremental projection, windowing, fence splitting, settings and the host generation flow over plain data and renders the whole view; `test/render.mjs` loads the built `client.js` with the host React in jsdom and renders a real OpenUI program through the official Renderer.
- CI (`.github/workflows/ci.yml`) runs `npm ci` + `npm test` on Node 20/24, verifies built artifacts and the lockfile are tracked and unchanged, checks `npm pack` contents, and packs a release artifact on tag pushes.
- Install: `npm pack` then `dsh plugin --profile web add ./dsh-cgpt-stream-0.3.0.tgz` (`--profile web` for the official web build; the desktop `desktop` profile is app-managed — install the same tarball through the app's plugin market), or `dsh plugin add <directory>` while developing. Requires DSH `>=0.2.2-rc.1 <0.3.0-0 || 0.3.0-rc.1` (see `engines.dsh`). Uninstall: `dsh plugin --profile web remove dsh-cgpt-stream`.

### What has been done (project history)

Per [PROJECT-CARDS.md](PROJECT-CARDS.md) and the commit history:

1. **Research**: secondary source audits of DSH 0.2.2-rc.5 and 0.2.3-alpha.4 per official plugin authoring requirements (`DSH_Source_Audit_0.2.3_alpha.4.md`, `research/`).
2. **Prototype**: delivered the standalone plugin; verified verbatim streaming, stick-to-bottom/return-to-bottom, tool arguments, A/B/C, dark mode and narrow screens on a virtual DSH.
3. **Engineering**: CI/CD and push guidelines per DSH official requirements; added the `dsh-plugin` repo topic and the [dsh-plugin.org](https://dsh-plugin.org/) listing authorization.
4. **Optimization rounds**: dead-code cleanup, copy-logic dedup, Markdown memoization, `fmtTime` reuse (−42% on 300-message renders), incremental projection and viewport windowing (~10x per-token render, ~2900x on unchanged snapshots; see the plugin README benchmark).
5. **Feature expansion**: `dsh-ui` JSON card fences, streaming card preview with draft-confirmation backfill, settings panel (Host Config persistence), plugin listing metadata.
6. **OpenUI integration**: switched from the bounded static parser to the official `@openuidev` runtime (fences + `openui_generate` tool results render uniformly) and added the host-side `/openui` generation gate.

Real-host re-verification is done for the merged form's rendering path: on a DSH 0.3.0-rc.1 Web host (isolated `DSH_HOME`, synthetic session event log, Chrome), both the main chat and the "Streaming chat" view rendered a `BarChart` through the official `Renderer` (the main-chat `openui` fence is no longer shown as a code block), and clicking an OpenUI card `@ToAssistant` button filled `/openui 查看收入明细` into the host composer without auto-sending; the model-driven `/openui` generation path still needs verification in a credentialed environment. See the "Verified / not verified" section of the plugin [README](plugins/dsh-cgpt-stream/README.md).

### Repository layout

~~~text
plugins/dsh-cgpt-stream/   the plugin itself (src/, build artifacts, tests, locale)
.github/workflows/ci.yml   CI
research/                  DSH source audit research
docs/agents/               agent collaboration conventions (issue tracker, triage, domain docs)
PROJECT-CARDS.md           task records
CONTRIBUTING.md            contribution and push guidelines
~~~

### Attribution and license

MIT (see [LICENSE](LICENSE) and `plugins/dsh-cgpt-stream/NOTICE`). The host `/openui` gate and generation loop are adapted from [dsh-openui-studio](https://github.com/zouyao-andy/dsh-openui-studio) (MIT); OpenUI comes from [thesysdev/openui](https://github.com/thesysdev/openui) (MIT). This repository is a third-party DSH plugin package, not the DeepSeek Harness core repository.

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.