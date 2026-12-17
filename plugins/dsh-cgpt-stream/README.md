# dsh-cgpt-stream

以 [OpenUI](https://openui.com/) 为核心设计的 DSH 流式对话展示插件：在 DSH 里实现类似 ChatGPT / Codex 的流式展示——把当前会话渲染成流式转录（逐字流式、推理、工具调用、token 用量），提供三种可切换的视觉方案与齿轮设置面板；`` ```dsh-ui `` JSON 卡片与 `` ```openui `` OpenUI Lang 卡片走官方 `@openuidev` 运行时，并支持 `/openui <问题>` 由 Host 生成可交互界面。它不修改会话历史，不接管输入区；确认后可将卡片回复回填到当前空草稿。设置通过宿主 Host Config 持久化。

> 样式、slot 顺序和调试出口仍按原型阶段约定维护，后续可能调整。

## 它做什么

- 注册一个名为「流式对话」的 `conversation.view` 标签页（当前排在「对话」之后、「轨迹」之前）。
- 直接读取宿主 `useChat` 快照：用户消息、助手流式文本、思考片段、工具调用与结果、中断、上下文压缩、token 用量。
- 复用宿主原生 composer：草稿、上传、发送、排队、停止都由 DSH 负责；Markdown 交给宿主共享渲染器。
- 提供齿轮设置面板：切换 A/B/C 风格，并即时开关 `dsh-ui` 卡片、OpenUI 卡片、草稿回填、长会话窗口化、复制按钮、工具调用、思考过程与 token 用量；设置写入插件 Host Config（`cgpt-stream` 命名空间的 volatile 字段），刷新页面或重载插件后保留。
- 提供三套视觉：

| 参数 | 风格 | 特征 |
| --- | --- | --- |
| `?cgpt=A` | ChatGPT 原生 | 748px、右对齐用户气泡、无头像、15.5px/1.75、绿色强调、hover 复制 |
| `?cgpt=B` | 终端密度 | 900px、等宽字体、左侧时间线、`›` 前缀、块状光标 |
| `?cgpt=C` | 卡片工作台 | 820px、每轮一张卡、头像、状态 chip、token 页脚 |

样式也可用视图顶部的原型条切换。选择会写入 URL `cgpt` 参数和 `sessionStorage`。

## OpenUI 生成式回答

- 输入 `/openui <问题>`，Host 命令门控做长度校验（默认上限 `maxQuestionChars` 8000 字符）并入队；`agent/pre-step` 放行后主模型调用 `openui_generate` 工具，用当前会话模型生成 OpenUI Lang，官方解析器校验失败时允许一次修复，最终保存为工具结果。
- 「流式对话」视图的工具行与主聊天的 `turnTail` 都用官方 `Renderer` 渲染这张结果卡；普通 Markdown 对话、推理和工具行不受影响。
- 卡片上的按钮/表单交互在本地执行；`@ToAssistant` 会把建议问题填回 composer（前缀 `/openui `），不会自动发送。
- 生成器调参键（provider/model/maxTokens/temperature/reasoningEffort/maxQuestionChars/promptSuffix）在 `cordis.patch.yml`；`null` 继承当前会话与模型设置。
- Host 的 `/openui` 门控与生成循环参考了 [dsh-openui-studio](https://github.com/zouyao-andy/dsh-openui-studio)（MIT）。

## OpenUI 渲染

消息中的 `` ```openui `` / `` ```openui-lang `` 围栏与 `openui_generate` 工具结果统一交给官方 `@openuidev` 运行时渲染：组件库、Prompt/Schema（85 个官方组件，构建时由 `scripts/gen.mjs` 生成）与 Renderer 都来自官方包，插件不复制 OpenUI 的聊天壳、线程或输入区。运行时约 3.6MB，esbuild 打包后懒加载嵌在 `client.js` 里，只在出现 OpenUI 内容时求值。主聊天通过 `conversation.chat.markdown.fence` HOC 层接管 `openui` / `openui-lang` 两个语言键，其余语言（Mermaid、数学、diff/patch 等）仍走宿主原有层；「流式对话」视图按围栏切分后调用同一渲染组件。

> 历史取舍：此前版本用内置的有界静态解析器渲染 OpenUI Lang 子集（不引入运行时）。按产品方向改为官方运行时后，围栏与生成结果获得完整组件库与交互，代价是包体增大与运行时懒加载；静态解析器（原 `src/24-openui.js`）已移除。

流式生成中的未闭合 OpenUI 围栏由官方 Renderer 以 `isStreaming` 渐进渲染（标题显示生成状态、不暴露部分源码复制）；生成结束仍未闭合时切换为「内容未完整」占位并可展开原文。渲染失败由 ErrorBoundary 降级，不拖垮会话页。`dsh-ui` JSON 卡片仍走插件自带的卡片组件（`src/25-ui.js`），与 OpenUI 卡片相互独立。

## 安装

从本目录构建后安装：

~~~bash
npm test          # 构建 Host/Client 并跑冒烟与真实渲染断言
npm pack          # 生成 dsh-cgpt-stream-0.3.0.tgz
dsh plugin --profile web add ./dsh-cgpt-stream-0.3.0.tgz
~~~

也可以直接安装目录（开发时）：

~~~bash
dsh plugin --profile web add /绝对路径/plugins/dsh-cgpt-stream
~~~

`--profile web` 适用于官方网页版（`dsh web`）；官方桌面版的 `desktop` profile 由应用独占管理，请在应用插件市场或插件管理器中安装同一 tarball。

装好后打开任意会话，选择「流式对话」标签（宿主未热加载时再重启 DSH）。卸载：

~~~bash
dsh plugin --profile web remove dsh-cgpt-stream
~~~

## 设计约束

- **普通轮次只读**：没有自己的存储或网络请求；只有显式 `/openui` 会调用模型生成界面（必要时一次修复）。
- **复用宿主输入区**：不复制输入框，也不重写发送状态机。
- **错误隔离**：视图有 ErrorBoundary；单个节点数据不合法时降级为空，不拖垮整个会话页。
- **Markdown 用宿主的**：正文交给 `@deepseek-ai/dsh-client-ui-primitives` 的 `MarkdownText`（与原生转录同一渲染器），插件只负责把 ```` ```dsh-ui ```` 与 ```` ```openui ```` 围栏切出来。不做 `innerHTML`；链接只允许 `http(s)` / `mailto`。
- **流式安全**：未闭合围栏在流式生成中渐进渲染、落定仍未闭合时显示占位与原文；运行中的工具参数不 `JSON.parse`，落定后才展示结果；已闭合且未变化的卡片不被后续流式文本重建。
- **样式隔离**：所有选择器都在 `.cgpt-` 命名空间下，OpenUI 卡片变量限定在 `.cgpt-openui`，主题色走 `--dsw-alias-*` token，深色模式跟随 `body[data-ds-dark-theme]`。
- **构建产物随包发布**：`client.js`（内含懒加载的 OpenUI 运行时）与 `index.js` 都是提交到仓库的构建产物。

## 交互卡片与草稿

`dsh-ui` 围栏使用 `card` / `stats` / `chart` / `table` / `steps` / `progress` / `tags` / `keyvalue` / `collapse` / `input` / `select` / `choices` / `button` / `text` 等条目；OpenUI 卡片的交互动作（如 `@ToAssistant`）填回 composer 而非直接发送。dsh-ui 草稿回填经宿主带修订号检查的 `inputActions.insertText`：点按钮预览 → 核对全文 → 确认回填 → 在原生输入区手动发送。已有草稿、附件、输入忙碌或没有宿主接口时拒绝写入。确认期间编辑草稿或切换会话会使旧确认失效。无持久化表单、网络请求、自动发送或命令执行。

## 已验证 / 未验证

历史验证（按来源分开记录）：

真实 DSH 0.3.0-rc.1 Web 宿主 + Chrome（隔离 `DSH_HOME`、合成 session 事件日志、未配置模型凭据）——合并后的官方运行时形态：

- 主聊天 `turnTail` 与「流式对话」视图都加载官方 `Renderer` 并渲染 `openui_generate` 工具结果与 `` ```openui `` 围栏中的 `Card` + `BarChart`（SVG 柱状图，深色主题默认 A 变体）；主聊天里 `openui` 围栏直接显示卡片而非代码块，主聊天与流式视图各渲染 2 张卡片（合成会话含工具结果 + 围栏）且无原始代码块残留。
- 在「流式对话」视图点击卡片 `@ToAssistant` 按钮：`/openui 查看收入明细` 被整段写入宿主 composer 草稿并聚焦输入框，不自动发送；修复宿主 `button { color: inherit }` 重置覆盖 OpenUI 按钮文字颜色后，深色主题下白底主按钮文字可读（`--openui-text-accent-*` 映射到宿主 inverse label，六个按钮变体单独恢复文字 token）。插件样式、OpenUI 样式表均正常安装，无插件侧 React 错误。
- Host 侧 `/openui` 命令与 `openui_generate` 工具未被实际调用（该环境无模型凭据）。

虚拟 DSH 0.3.0-rc.1 + Chrome（无凭据，固定快照插槽，真实 `RootView`、宿主 React 与原生输入区）——视图、设置与草稿链路：

- 增量与完整显示、预览、取消、已占用草稿、编辑冲突、双击保护、图表和键盘操作；A/B/C 在明暗主题与 1200 / 390 px 视口均无插件横向溢出。
- 增量投影：相同快照直接返回缓存；流式 token 只重投影最后一个用户消息之后的行；新消息追加保留前缀。
- 视口窗口化：长会话默认只挂载最近 80 行，「加载更早的 N 条消息」每次增加 200 行并保持滚动位置。
- 性能基准（Node 26，1000 轮 / 2000 行，`node --expose-gc test/bench.mjs 1000`，对比 a5d716ae）：每 token 视图渲染 1.63→0.17 ms；单 token 投影 1.48→0.15 ms；未变化快照 1.49→0.0005 ms；挂载行 2000→80。冷首屏与 JS 堆差异不显著；真实浏览器布局与 React 协调未测。
- 降级：宿主共享 UI 模块缺失时仍可加载，Markdown 退为纯文本、复制按钮无动作。

虚拟 DSH 0.2.2-rc.5 客户端源码 + 真实模型会话——OpenUI 生成链路：

- `/openui 画一个近六个月收入的柱状图` → 命令返回「已请求 OpenUI 生成。」→ 主模型调用 `openui_generate` → Host 生成并保存合法 OpenUI Lang（`root = Card([...])`，含 `BarChart`、KPI、明细表）→ 主聊天和「流式对话」视图都渲染出这张卡 → 主模型用一句摘要收尾。

当前测试套件（合并后）：

- 冒烟断言覆盖快照分组、增量投影、窗口化、pending 行、工具状态、dsh-ui 围栏切分（含未闭合围栏）、OpenUI 围栏切分与占位、设置持久化链路、Host `/openui` 门控与修复流程、整视图渲染（空态与消息态）。
- 真实渲染：在 jsdom 中用宿主 React 加载构建后的 `client.js`，官方 Renderer 成功渲染 `Card` + `BarChart`；主聊天 `conversation.chat.markdown.fence` 层注册了 `openui` / `openui-lang` 两个语言键；流式未闭合 `` ```openui `` 围栏以 `isStreaming` 渐进渲染出部分柱状图，落定仍未闭合时保留「内容未完整」占位且不渲染部分界面；断言 OpenUI 强调文字 token 映射到宿主 inverse label，六个按钮变体保留文字颜色覆盖规则。

未验证或不支持：

- **真实模型驱动的 `/openui` 生成链路未在 DSH 0.3.0-rc.1 有凭据环境端到端复验**：Host 侧 Config（设置服务）与生成链路（`llm`/`agentDefaultModel` 注入、patch 调参键）并存时的实际生成、一次修复与结果保存；API 形状已按 DSH 0.3.0-rc.1 源码核对。
- OpenUI 卡片的 `@ToAssistant` 按钮已在真实宿主点击验收；`@OpenUrl` 与表单提交（`formState`/`context` 传入 composer 消息）未在真实 UI 点击验证。
- 流式围栏渐进渲染只在 jsdom 真实 React 渲染中验证；未在真实宿主中观察逐 token 更新与最终落定切换。
- OpenUI 官方运行时卡片只在默认 A 变体、深色主题、桌面宽度真实宿主验收过；B/C、390px 窄屏、浅色主题未对官方卡片复验。
- 空会话空态：DSH 在首条消息前不显示会话标签，实际入口无法到达该分支；空态仅作为容错渲染保留。
- A 变体的页脚在无 hover 设备上通过 `@media (hover: none)` 常显；已在 Chrome 触屏模拟上下文验证，尚未在真实触屏硬件复验（B/C 始终显示）。
- 附件/图片只显示数量，不渲染缩略图；不做代码高亮。
- 不覆盖 Mermaid、数学、diff/patch 等其他语言的 `conversation.chat.markdown.fence` 层；仅接管 `openui` / `openui-lang` 两个语言键。
- 主聊天每个 `turnTail` 在节点更新时扫描整个节点表，长会话性能未专门验收。
- OpenUI 运行时让 `client.js` 增大约 3.6MB；安装包体积明显变大。
- 0.2.3-alpha.4 及其他 0.3 版本未回归。

## 开发

~~~bash
npm run build     # 生成 OpenUI Prompt/Schema，打包 index.js 和 client.js
npm test          # build + smoke + jsdom 真实渲染
node --expose-gc test/bench.mjs 1000   # 增量投影与窗口渲染基准
~~~

源码顺序固定为 `00-head`（加载器与工具函数）、`10-data`（快照投影）、`15-settings`（设置存储与面板）、`20-markdown`（围栏切分）、`25-ui`（dsh-ui 卡片组件）、`30-tools`、`40-messages`、`45-openui`（OpenUI 官方运行时卡片）、`50-view`。`build.mjs` 用 esbuild 打包 Host 与 OpenUI 运行时，再把运行时懒加载地嵌进 `client.js`；React/ReactDOM/JSX runtime 走宿主外部依赖。

`src/50-view.js` 末尾的 `exports.__test` 是给测试用的纯函数/组件出口，仅在 `window.__CGPT_TEST__` 置位时挂载（发布包不暴露），正式版应整体删除。

## 收录授权

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

## 归属

原型归属、是否并入正式插件、以及最终视觉方案，均由后续评审决定。当前作为独立包放在工作区 `plugins/dsh-cgpt-stream`，不向 DSH 会话自动发送消息。OpenUI 本身来自 [thesysdev/openui](https://github.com/thesysdev/openui)（MIT）。