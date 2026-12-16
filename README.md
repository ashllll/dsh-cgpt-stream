# dsh-cgpt-stream

[中文](#中文) | [English](#english)

一个 **DeepSeek Harness（DSH）第三方插件原型**：把 DSH 会话渲染成 ChatGPT 风格的流式对话转录（三种可切换视觉方案），并接入 [OpenUI](https://openui.com/)，用 `/openui` 命令在对话中生成可交互的图表、表格与卡片。

> 定位：回答「聊天式流式对话在 DSH 里应该长什么样」的一次性原型。不是正式产品；样式、slot 顺序与调试出口均按原型对待。归属与是否并入正式插件由后续评审决定。

---

<a id="中文"></a>
## 中文

### 这个项目在做什么

DSH 是 all-plugin 的 Cordis agent harness。本仓库是一个独立插件包 `plugins/dsh-cgpt-stream`，以组合包（bundle）形式安装进 DSH profile，做两件事：

1. **流式对话视图**：注册一个名为「流式对话」的 `conversation.view` 标签页（排在「对话」之后、「轨迹」之前），直接读取宿主 `useChat` 快照，把会话渲染成 ChatGPT 风格的流式转录，提供 A/B/C 三套视觉方案。
2. **OpenUI 生成式回答**：输入 `/openui <问题>`，Host 用当前会话模型生成 OpenUI Lang，经官方解析器校验后保存为 `openui_generate` 工具结果，由官方 Renderer 渲染成可交互卡片。

普通轮次完全只读：插件没有自己的存储或网络请求，也不复制宿主的输入区与发送状态机。

### 实现了什么功能

**流式转录视图**

- 读取宿主快照：用户消息、助手流式文本、思考片段、工具调用与结果、中断、上下文压缩、token 用量。
- 复用宿主原生 composer：草稿、上传、发送、排队、停止全部由 DSH 负责。
- 三套视觉，用视图顶部原型条、`?cgpt=A|B|C` URL 参数或 `sessionStorage` 切换：

| 参数 | 风格 | 特征 |
| --- | --- | --- |
| `?cgpt=A` | ChatGPT 原生 | 748px、右对齐用户气泡、无头像、15.5px/1.75、绿色强调、hover 复制 |
| `?cgpt=B` | 终端密度 | 900px、等宽字体、左侧时间线、`›` 前缀、块状光标 |
| `?cgpt=C` | 卡片工作台 | 820px、每轮一张卡、头像、状态 chip、token 页脚 |

**OpenUI 生成式回答**

- `/openui <问题>` 由 Host 命令门控：长度校验（默认上限 8000 字符）、入队、`agent/pre-step` 放行，主模型调用 `openui_generate` 工具完成生成；官方解析器校验失败时允许一次修复。
- 主聊天（`turnTail` slot）与「流式对话」视图都用官方 `Renderer` 渲染结果卡；普通 Markdown 对话、推理和工具行不受影响。
- 卡片上的按钮/表单交互在本地执行；`@ToAssistant` 把建议问题填回 composer（前缀 `/openui `），不会自动发送。
- 组件库、Prompt 和渲染器来自 `@openuidev/*`；Host 只做生成与校验，不复制 OpenUI 的聊天壳、线程或输入区。

**工程与安全约束**

- 错误隔离：视图有 ErrorBoundary，单个节点数据不合法时降级为空，不拖垮整个会话页。
- 安全渲染：Markdown 走自带纯文本渲染器，不用 `innerHTML`；链接只允许 `http(s)` / `mailto`；OpenUI Lang 由官方解析器处理，不执行模型返回的任意 HTML/JS。
- 流式安全：未闭合围栏按代码块显示；运行中的工具参数不 `JSON.parse`，落定后才展示结果。
- 样式隔离：选择器都在 `.cgpt-` 命名空间；OpenUI 卡片变量限定在 `.cgpt-openui`，主题色走 `--dsw-alias-*` token，深色模式跟随 `body[data-ds-dark-theme]`。

### 架构与构建

- **Host 半**（`src/host.js` → `index.js`）：注入 `llm`、`agentDefaultModel`；实现 `/openui` 命令门控与生成循环；7 个可配置项（provider/model/maxTokens/temperature/reasoningEffort/maxQuestionChars/promptSuffix）经 `cordis.patch.yml` 暴露，`null` 继承会话设置。
- **Client 半**（`src/00-head.js` … `src/50-view.js` → `client.js`）：模块加载器、快照投影、Markdown、工具行、消息渲染、OpenUI 卡片、视图注册。源码顺序固定，`build.mjs` 用 esbuild 打包并把 OpenUI 运行时懒加载嵌进 `client.js`；React/ReactDOM/JSX runtime 走宿主外部依赖。
- **构建产物随仓库发布**：`client.js`（内含约 3.6MB OpenUI 运行时）、`index.js`（内含 85 个官方组件的 Prompt/Schema）与 `src/generated/library.js` 都是提交到仓库的产物，CI 校验其与源码同步。

### 开发、测试与 CI

~~~bash
npm ci
npm test          # build + 冒烟断言 + jsdom 真实渲染断言
npm run build     # 生成 OpenUI Prompt/Schema，打包 index.js 和 client.js
~~~

- 测试分两层：`test/smoke.mjs` 用纯数据断言快照分组、pending 行、工具状态、安全链接与 Markdown 渲染并渲染整个视图；`test/render.mjs` 在 jsdom 中用宿主 React 加载构建后的 `client.js`，用官方 Renderer 渲染真实 OpenUI 程序。
- CI（`.github/workflows/ci.yml`）在 Node 20/24 上跑 `npm ci` + `npm test`，校验构建产物与 lock 文件已提交且无差异，并做 `npm pack` 内容检查；tag 推送时打包发布产物。
- 安装：`npm pack` 后 `dsh plugin add ./dsh-cgpt-stream-<version>.tgz`，或开发时直接 `dsh plugin add <目录>`；卸载 `dsh plugin remove dsh-cgpt-stream`。要求 DSH `>=0.2.2-rc.5 <0.3.0-0`（见 `engines.dsh`）。

### 做了些什么（项目历程）

按 [PROJECT-CARDS.md](PROJECT-CARDS.md) 的任务记录：

1. **调研**：按 DSH 官方插件创作要求完成 DSH 0.2.2-rc.5 与 0.2.3-alpha.4 源码二次审核（见 `DSH_Source_Audit_0.2.3_alpha.4.md`、`research/`）。
2. **原型**：交付独立插件，虚拟 DSH 实测逐字流式、贴底/回底、工具参数、A/B/C、深色与窄屏。
3. **工程化**：按 DSH 官方要求配置 CI/CD 与推送规范，添加 `dsh-plugin` 仓库 topic。
4. **多轮优化**：死代码清理、复制逻辑去重（useCopy hook）、Markdown 记忆化、`fmtTime` 格式化器复用（300 条消息渲染 27.8→16.0ms，−42%）。
5. **运行时验证**：真实 DSH + Chrome 与虚拟 DSH 端到端（真实模型）验证流式回复、代码块复制、推理块展开、触屏页脚、OpenUI 生成链路（`/openui` → `openui_generate` → 双视图渲染卡片）。
6. **OpenUI 集成**：Host 生成门控 + Client 官方渲染器卡片 + 冒烟/真实渲染测试。

已验证与未验证清单见插件 [README](plugins/dsh-cgpt-stream/README.md)「已验证 / 未验证」一节；未覆盖项包括 OpenUI 卡片交互的实机点击、窄屏/浅色验收、长会话 `turnTail` 性能等。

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

---

<a id="english"></a>
## English

### What this project is

DeepSeek Harness (DSH) is an all-plugin Cordis agent harness. This repository is a standalone plugin package `plugins/dsh-cgpt-stream`, installed into a DSH profile as a bundle, doing two things:

1. **Streaming conversation view**: registers a `conversation.view` tab named "Streaming chat" (after "Conversation", before "Trace") that reads the host `useChat` snapshot and renders the session as a ChatGPT-style streaming transcript with three switchable visual variants.
2. **OpenUI generative answers**: `/openui <question>` lets the host generate OpenUI Lang with the current session model, validated by the official parser and saved as an `openui_generate` tool result, rendered as interactive cards by the official Renderer.

Ordinary turns are strictly read-only: the plugin keeps no storage of its own, makes no network requests beyond explicit generation, and reuses the host composer and send state machine.

### What it implements

**Streaming transcript view**

- Reads the host snapshot: user messages, streaming assistant text, reasoning fragments, tool calls and results, interruptions, context compaction, token usage.
- Reuses the native composer: drafts, uploads, sending, queueing and stopping stay with DSH.
- Three visual variants, switchable via the prototype bar, the `?cgpt=A|B|C` URL parameter, or `sessionStorage`:

| Param | Style | Traits |
| --- | --- | --- |
| `?cgpt=A` | ChatGPT native | 748px, right-aligned user bubbles, no avatars, 15.5px/1.75, green accent, hover copy |
| `?cgpt=B` | Terminal density | 900px, monospace, left timeline, `›` prefixes, block cursor |
| `?cgpt=C` | Card workbench | 820px, one card per turn, avatars, status chips, token footer |

**OpenUI generative answers**

- `/openui <question>` is gated on the host: length check (8000 chars by default), enqueue, `agent/pre-step` pass-through; the main model calls the `openui_generate` tool, and one repair attempt is allowed when official parser validation fails.
- Both the main chat (`turnTail` slot) and the streaming view render the result card with the official `Renderer`; ordinary Markdown conversation, reasoning and tool rows are untouched.
- Card buttons/forms run locally; `@ToAssistant` fills the suggested question back into the composer (prefixed `/openui `) without auto-sending.
- Component library, prompt and renderer come from `@openuidev/*`; the host only generates and validates — it never copies OpenUI's chat shell, threads or input area.

**Engineering and safety constraints**

- Error isolation: the view has an ErrorBoundary; one malformed node degrades to empty instead of taking down the page.
- Safe rendering: Markdown goes through the built-in plain-text renderer without `innerHTML`; links allow only `http(s)` / `mailto`; OpenUI Lang is handled by the official parser — arbitrary HTML/JS from the model is never executed.
- Streaming safety: unclosed fences render as code blocks; running tool arguments are never `JSON.parse`d before they settle.
- Style isolation: selectors live under the `.cgpt-` namespace; OpenUI card variables are scoped to `.cgpt-openui`, theme colors use `--dsw-alias-*` tokens, dark mode follows `body[data-ds-dark-theme]`.

### Architecture and build

- **Host half** (`src/host.js` → `index.js`): injects `llm` and `agentDefaultModel`; implements the `/openui` command gate and generation loop; seven config keys (provider/model/maxTokens/temperature/reasoningEffort/maxQuestionChars/promptSuffix) exposed via `cordis.patch.yml`, where `null` inherits session settings.
- **Client half** (`src/00-head.js` … `src/50-view.js` → `client.js`): module loader, snapshot projection, Markdown, tool rows, message rendering, OpenUI cards, view registration. Source order is fixed; `build.mjs` bundles with esbuild and lazy-loads the OpenUI runtime into `client.js`; React/ReactDOM/JSX runtime come from host externals.
- **Build artifacts ship with the repo**: `client.js` (embedding the ~3.6MB OpenUI runtime), `index.js` (embedding prompt/schema for 85 official components) and `src/generated/library.js` are committed artifacts; CI verifies they stay in sync with sources.

### Development, tests and CI

~~~bash
npm ci
npm test          # build + smoke assertions + real jsdom render assertions
npm run build     # generate OpenUI prompt/schema, bundle index.js and client.js
~~~

- Two test layers: `test/smoke.mjs` asserts snapshot grouping, pending rows, tool status, safe links and Markdown rendering over plain data and renders the whole view; `test/render.mjs` loads the built `client.js` with the host React in jsdom and renders a real OpenUI program through the official Renderer.
- CI (`.github/workflows/ci.yml`) runs `npm ci` + `npm test` on Node 20/24, verifies built artifacts and the lockfile are committed and unchanged, checks `npm pack` contents, and packs a release artifact on tag pushes.
- Install: `npm pack` then `dsh plugin add ./dsh-cgpt-stream-<version>.tgz`, or `dsh plugin add <directory>` while developing; uninstall with `dsh plugin remove dsh-cgpt-stream`. Requires DSH `>=0.2.2-rc.5 <0.3.0-0` (see `engines.dsh`).

### What has been done (project history)

Per the task records in [PROJECT-CARDS.md](PROJECT-CARDS.md):

1. **Research**: secondary source audits of DSH 0.2.2-rc.5 and 0.2.3-alpha.4 per official plugin authoring requirements (see `DSH_Source_Audit_0.2.3_alpha.4.md`, `research/`).
2. **Prototype**: delivered the standalone plugin; verified verbatim streaming, stick-to-bottom/return-to-bottom, tool arguments, A/B/C, dark mode and narrow screens on a virtual DSH.
3. **Engineering**: CI/CD and push guidelines per DSH official requirements; added the `dsh-plugin` repo topic.
4. **Optimization rounds**: dead-code cleanup, copy-logic dedup (useCopy hook), Markdown memoization, `fmtTime` formatter reuse (300-message render 27.8→16.0ms, −42%).
5. **Runtime verification**: real DSH + Chrome and virtual-DSH end-to-end runs (real model) covering streaming replies, code-block copy, reasoning expansion, touch-context footers, and the OpenUI generation chain (`/openui` → `openui_generate` → card rendered in both views).
6. **OpenUI integration**: host generation gate + client official-renderer cards + smoke/real-render tests.

See the "Verified / not verified" section of the plugin [README](plugins/dsh-cgpt-stream/README.md) for the full verification list; uncovered items include on-device clicks of OpenUI card interactions, narrow-screen/light-theme acceptance, and long-session `turnTail` performance.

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