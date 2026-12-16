# dsh-cgpt-stream

一个 **一次性原型**：把当前 DSH 会话渲染成 ChatGPT 风格的流式转录，并提供三种可切换的视觉方案；同时接入 [OpenUI](https://openui.com/)，用 `/openui` 在对话里生成可交互的图表、表格和卡片。

> 这个包用于回答「聊天流式对话在 DSH 里应该长什么样」。它不是正式产品，样式、slot 顺序和调试出口都按原型对待。

## 它做什么

- 注册一个名为「流式对话」的 `conversation.view` 标签页（当前排在「对话」之后、「轨迹」之前）。
- 直接读取宿主 `useChat` 快照：用户消息、助手流式文本、思考片段、工具调用与结果、中断、上下文压缩、token 用量。
- 复用宿主原生 composer：草稿、上传、发送、排队、停止都由 DSH 负责。
- 提供三套视觉：

| 参数 | 风格 | 特征 |
| --- | --- | --- |
| `?cgpt=A` | ChatGPT 原生 | 748px、右对齐用户气泡、无头像、15.5px/1.75、绿色强调、hover 复制 |
| `?cgpt=B` | 终端密度 | 900px、等宽字体、左侧时间线、`›` 前缀、块状光标 |
| `?cgpt=C` | 卡片工作台 | 820px、每轮一张卡、头像、状态 chip、token 页脚 |

样式也可用视图顶部的原型条切换。选择会写入 URL `cgpt` 参数和 `sessionStorage`。

### OpenUI 生成式回答

- 输入 `/openui <问题>`，Host 用当前会话模型生成 OpenUI Lang，官方解析器校验后保存为 `openui_generate` 工具结果。
- 「流式对话」视图和主聊天都会用官方 `Renderer` 渲染这张结果卡；普通 Markdown 对话、推理和工具行不受影响。
- 卡片上的按钮/表单交互在本地执行；`@ToAssistant` 会把建议问题填回 composer（前缀 `/openui `），不会自动发送。
- 组件库、Prompt 和渲染器来自 `@openuidev/*`；Host 只做生成与校验，不复制 OpenUI 的聊天壳、线程或输入区。

## 安装

从本目录构建后安装：

~~~bash
npm ci
npm test          # 构建 Host/Client 并跑冒烟与真实渲染断言
npm pack          # 生成 dsh-cgpt-stream-0.2.0.tgz
dsh plugin add ./dsh-cgpt-stream-0.2.0.tgz
~~~

也可以直接安装目录（开发时）：

~~~bash
dsh plugin add /绝对路径/plugins/dsh-cgpt-stream
~~~

装好后重启 DSH，打开任意会话：

- 选择「流式对话」标签查看 A/B/C 转录。
- 在原生输入区输入 `/openui 画一个近六个月收入柱状图` 生成 OpenUI 回答。
- 卸载：`dsh plugin remove dsh-cgpt-stream`。

## 设计约束

- **普通轮次只读**：没有自己的存储或网络请求；只有显式 `/openui` 会调用模型生成界面（必要时一次修复）。
- **复用宿主输入区**：不复制输入框，也不重写发送状态机。
- **错误隔离**：视图有 ErrorBoundary；单个节点数据不合法时降级为空，不拖垮整个会话页。
- **安全渲染**：Markdown 走自带的纯文本渲染器，不使用 `innerHTML`；链接只允许 `http(s)` / `mailto`。OpenUI Lang 由官方解析器和 Renderer 处理，不执行模型返回的任意 HTML/JS。
- **流式安全**：未闭合的围栏按代码块显示；运行中的工具参数不 `JSON.parse`，落定后才展示结果。
- **样式隔离**：转录选择器都在 `.cgpt-` 命名空间下；OpenUI 卡片变量限定在 `.cgpt-openui`，主题色走 `--dsw-alias-*` token，深色模式跟随 `body[data-ds-dark-theme]`。
- **构建产物随包发布**：`client.js`（内含 3.6MB OpenUI 运行时）和 `index.js`（内含 85 个官方组件的 Prompt/Schema）都是提交到仓库的构建产物。

## 已验证 / 未验证

已验证：

- `conversation.view` 注册、标签切换、真实会话消息与工具结果渲染（0.2.2-rc.5 客户端源码 + 虚拟 DSH 真实模型会话）。
- 逐字流式、自动贴底、回到底部；三种风格在 1153px 下贴底、无横向溢出；深色 token 可读（见上一轮验收记录）。
- 冒烟断言覆盖快照分组、pending 行、工具状态、安全链接与 Markdown 纯文本渲染，并渲染整个视图。
- Host 流程：`/openui` 命令入队、`agent/pre-step` 放行、`openui_generate` 工具生成并解析 OpenUI Lang。
- 真实渲染：在 jsdom 中用宿主 React 加载构建后的 `client.js`，官方 Renderer 成功渲染 `Card` + `BarChart`。
- 虚拟 DSH 端到端（DSH NEXT 2.0.24-next / 客户端 0.2.2-rc.5，真实 DeepSeek V4.1 Flash）：输入 `/openui 画一个近六个月收入的柱状图` → 命令返回「已请求 OpenUI 生成。」→ 主模型调用 `openui_generate` → Host 生成并保存合法 OpenUI Lang（`root = Card([...])`，含 `BarChart`、KPI、明细表）→ 主聊天和「流式对话」视图都渲染出这张卡 → 主模型用一句摘要收尾。

未验证或不支持：

- 未在真实 UI 中点击 OpenUI 卡片上的按钮/表单；`@ToAssistant` 的 composer 填回逻辑只有单测，`@OpenUrl` 未点击验证。
- OpenUI 卡片只在默认 A 变体实机验收；B/C 共用同一组件和 CSS，未逐像素复验。
- OpenUI 卡片未在 390px 窄屏验收；宽表格/图表的卡片内滚动依赖官方组件样式。
- OpenUI 卡片只在深色 DSH 下截图验收；浅色主题保留官方默认变量，未截图复验。
- 主聊天每个 `turnTail` 在节点更新时扫描整个节点表，长会话性能未专门验收。
- 空会话空态、真实触屏硬件、附件缩略图、代码高亮仍未覆盖。
- 不覆盖 `conversation.chat.markdown.fence`，因此不会改变主 Chat 视图中的 Mermaid/数学/自定义围栏。
- 只在 0.2.2-rc.5 验证；0.2.3-alpha.4 的接口形态未回归。
- OpenUI 运行时让 `client.js` 增大约 3.6MB；安装包体积明显变大。

## 开发

~~~bash
npm run build     # 生成 OpenUI Prompt/Schema，打包 index.js 和 client.js
npm test          # build + smoke + jsdom 真实渲染
~~~

源码顺序固定为 `00-head`（加载器与工具函数）、`10-data`（快照投影）、`20-markdown`、`30-tools`、`40-messages`、`45-openui`、`50-view`。`build.mjs` 用 esbuild 打包 Host 和 OpenUI 运行时，再把运行时懒加载地嵌进 `client.js`；React/ReactDOM/JSX runtime 走宿主外部依赖。

`src/50-view.js` 末尾的 `exports.__test` 是给测试用的纯函数/组件出口，仅在 `window.__CGPT_TEST__` 置位时挂载（发布包不暴露），正式版应整体删除。

Host 的 `/openui` 门控与生成循环参考了 [dsh-openui-studio](https://github.com/zouyao-andy/dsh-openui-studio)（MIT）；OpenUI 本身来自 [thesysdev/openui](https://github.com/thesysdev/openui)（MIT）。

## 归属

原型归属、是否并入正式插件、以及最终视觉方案，均由后续评审决定。当前作为独立包放在工作区 `plugins/dsh-cgpt-stream`，不写入任何 DSH 会话。
