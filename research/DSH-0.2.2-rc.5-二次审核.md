# DSH 插件原型二次审核（0.2.2-rc.5 实测）

日期：2026-12-08
工作区：`/Volumes/U/CODE/聊天图标实现方式`
运行环境：DSH NEXT 2.0.24-next（macOS），核心客户端包 `0.2.2-rc.5`
设计依据：`DSH_Source_Audit_0.2.3_alpha.4.md`（针对 0.2.3-alpha.4，commit da0d984）

## 1. 审核目标

在开始原型前，核对设计文档中的扩展点、注册签名、数据形状与布局假设，确认它们在**当前安装版本**上可用；凡是与 0.2.3-alpha.4 设计稿不同的地方，以本机实测为准，并留下风险。

本记录只覆盖原型必需的最小面：

1. 以客户端插件注册一个会话视图（ChatGPT 风格转录）。
2. 从官方 `ChatSnapshot` 读取真实用户消息、助手流式增量与工具结果。
3. 复用宿主原生输入区与发送状态机，不复制输入框。
4. 三种可切换的视觉风格，共用同一份数据与 Markdown 渲染。
5. 在虚拟 DSH 中安装并做真实会话验收。

## 2. 结论摘要

- `conversation.view` 是 list/session 槽位，可直接注册一个新的会话标签页；视图组件会收到标准属性 `useChat`、`useSession`、`sessionId` 等。
- `useChat(selector)` 读取官方 `ChatSnapshot`；助手流式内容已经作为 `assistant-step` 节点（`status: "running"`）进入快照，无需自行监听 SSE 或 websocket。
- 工具调用以独立 `tool-call` 节点进入快照，结果在 `data.root` 中：运行中没有 `kind` 字段，完成后 `kind: "tool-result"`。工具名、参数原文、结果正文、错误、耗时均可读。
- 宿主输入区位于会话视图之外，由会话面板统一提供，新视图无需也不应自建输入框；这避免了丢失发送、排队、steer、停止等状态机。
- 本机未暴露官方 Markdown 渲染器作为公共 API，因此原型自带一个无 `innerHTML` 的轻量 Markdown 渲染器；这是原型的技术债，不是正式插件的推荐做法。
- 当前版本未发现 `conversation.chat.user.content` 可用注册面；不要走用户消息 Factory 路线。
- 当前版本没有可直接调用的 `virtual_dsh` 工具，但本机 `dsh-deep-ptc-mode` 附带 `lib/preview.mjs` 启动器，可用于等价的虚拟 DSH 验证。

## 3. 关键接口与实测证据

### 3.1 注册会话视图

官方 `dsh-client-ui-chat/src/client/apply.ts:237-253`：

```ts
ctx.slots.inject('conversation.view', () => {
  const disposeView = ctx.slots.register({
    name: 'conversation.view',
    id: 'chat',
    order: 0,
    label: () => t('view.chat'),
    locale: NS,
    children: { ... },
    store: chatStore,
    inject: (sessionId: SessionId): ChatViewInjected => { ... },
  }, ChatView)
  ...
})
```

- `conversation.view` 为 list/session，注册项需要 `name`、`id`；`order` 决定标签顺序，`label` 为无参函数。
- 第二个参数是 React 组件，而不是 render 回调。
- 现有占用者：chat 0、reader 1、trajectory 10、context 20、bili-context 30（本机 profile）。
- 原型选择 `order: -10`，让「流式对话」标签排在最左，便于验收；正式发布应改回不抢默认位置。

### 3.2 会话快照

`dsh-client-ui-chat/src/client/contract/snapshot.ts:111-118`：

```ts
interface ChatSnapshot {
  order: readonly string[]
  nodes: ChatNodeStore
  locations: ChatNodeLocationIndex
  navigation: ChatTurnNavigationIndex
  timeline: ConversationTimelineSnapshot
  legacy: { nodes; turnTimings; turnEnds; partial; runningCalls }
}
```

- 快照每次更新都创建新对象（`chat-snapshot-builder.ts:1201-1213`），`order` 在结构不变时保持引用。
- 官方 `ChatView.tsx:81/85` 分别用 `useChat(s => s.order)` 与 `useChat(s => s.nodes)`。
- 原型用单个 `useChat(s => s)`（选择器为模块级常量）读取完整快照，保证流式增量与工具状态都能触发重渲染。

位置解析（`conversation-nodes/common.ts:37-41`）：

```ts
function locationCoordinates(location) {
  if (location.kind === 'step') return { turn: location.turn.turn, step: location.step.step }
  if (location.kind === 'turn') return { turn: location.turn.turn }
  return {}
}
```

即 `node.location.turn.turn`，不是扁平 `location.turn`。原型分组时按此读取。

### 3.3 节点数据

来自 `dsh-client-ui-chat/src/client/contract/chat-nodes.ts` 与 `conversation-nodes/*`：

- `user` / `steering`：`data.content: ContentBlock[]`，文本块为 `{ type: 'text', text }`。
- `assistant-step`：`data.status: 'running' | 'settled' | 'interrupted'`，`blocks: AssistantBlock[]`，块类型 `text | reasoning | image | tool-call | other`。
- `tool-call`：`data.root` 为 `PreparingToolCall | StartedToolCall | ToolResultNode`；运行中没有 `kind`，完成后 `kind: 'tool-result'`，并带 `content: ContentBlock[]`、`isError`、`error`、`callTime`、`time`、`call`、`subCalls`。
- `turn-tail`：`data.tokenUsage` 可选，含 `promptTokens`、`outputTokens`、`totalTokens` 等。
- `turn-error`：`data.message`、`data.code`。
- `compaction`：`data.summary`。
- `turn-process` 是过程折叠行，原型跳过；同样跳过 `context`、`system-prompt`、`turn-trigger` 等非对话内容。

### 3.4 布局与输入区

- `.scrollBody` 是滚动容器；`.viewArea` 为普通文档流；`.composerSeat` 为 `position: sticky; bottom: 0`。视图不应接管滚动。
- 内容宽度变量 `--dsh-chat-content-width` 可用；原型列宽直接使用它，A 变体回退 748px。
- 输入区与发送状态机由会话面板提供，位于视图外层；新视图只渲染转录。
- 视图根节点应 `flex: 0 0 auto`，底部留白避免内容贴住输入区。

### 3.5 主题

- 颜色全部读 `--dsw-alias-*` 与 `--dsw-specific-bubble`，深浅色由宿主切换，不在原型里硬编码白底。
- 深色标记为 `body[data-ds-dark-theme]`（见 `dsh-client-ui-theme/README.md:48`），自定义强调色按此覆盖。
- 字体：`--dsw-font-family`；代码：`--ds-font-family-code`（并回退 `--dsh-font-family-code`）。

## 4. 与设计文档的差异 / 风险

1. 设计文档针对 0.2.3-alpha.4，本机为 0.2.2-rc.5；本文所有签名以本机抽出的源码为准。升级后需重新核对。
2. 官方 Markdown 渲染器未公开为稳定扩展面。原型自带的渲染器只覆盖常见语法（段落、标题、粗斜体、行内代码、代码块、列表、引用、GFM 表格、分隔线、链接），不追求完整 CommonMark。
3. `assistant-step` 与 `tool-call` 是分开的节点，同一轮内可能多次出现；原型按 `turn` 聚合成一条助手消息，并保持节点顺序。若官方未来改变事件归属，分组逻辑需要复核。
4. 流式阶段不对工具参数做 `JSON.parse`；只在结果已落定时展示格式化参数，避免半截 JSON 报错。
5. 原型在会话视图内注入一个顶部风格切换条；这是原型控件，不属于产品设计，正式版应移除或改为设置项。
6. 视图注册 `order: -10` 会排在原生「对话」左侧，可能成为默认页；这是为了验收，正式版应调整。
7. 虚拟 DSH 使用 `preview.mjs` 启动，不是 `virtual_dsh` 工具；验证环境会复制真实凭据并发起真实模型请求，仅用于本次验收。

## 5. 原型决策

| 决策 | 选择 | 理由 |
| --- | --- | --- |
| 形态 | 独立插件 `dsh-cgpt-stream` | 满足官方插件包结构；不污染现有插件 |
| 视图 | 新 `conversation.view` 标签「流式对话」 | 与原生 Chat 并存，可对照验收 |
| 输入 | 复用宿主原生输入区 | 不复制发送/排队/停止状态机 |
| 数据 | 直接读 `ChatSnapshot` | 真实流式增量与工具结果，不造数据 |
| 风格 | A ChatGPT 原生 / B 终端密度 / C 卡片工作台 | 三种差异足够大，能回答“应该长什么样” |
| 切换 | URL `?cgpt=A|B|C` + sessionStorage + 视图顶部原型条 | 可分享、可复现、无需设置页 |
| Markdown | 插件内轻量渲染，不使用 `innerHTML` | 当前无官方公共渲染器；避免 XSS |
| 滚动 | 向上找宿主滚动容器，贴底时自动跟随；上滚后显示“回到底部” | 尊重宿主滚动，不接管页面 |
| 工具 | 可展开的真实参数/结果，错误态与运行态区分 | 展示 DSH 工具流的关键差异 |
| 持久化 | 无 | 原型不引入存储；只有风格选择存 sessionStorage |

## 6. 验收口径

1. 虚拟 DSH 启动后能看到「流式对话」标签，点击进入视图。
2. 使用原生输入区发送一条真实消息，助手文本逐段出现（不是一次性渲染），并有运行态光标/思考指示。
3. 工具调用真实出现，运行中转圈/脉冲，完成后可展开查看参数与结果。
4. 三种风格都能显示同一段真实对话，切换后不丢数据。
5. 上滚后出现「回到底部」，点击后回到最新消息。
6. 空会话空态：当前 DSH 在首条消息前不显示会话标签，实际入口无法到达该分支；空态仅保留为容错渲染，不纳入本次验收。
7. 深浅色下文字、气泡、边框、代码块均可读。窄屏下插件根自身无横向溢出；宿主 composer 在 390px 下仍有 73px 溢出，原生 Chat 同样存在，记作宿主问题。

## 7. 未验证 / 后续

- 尚未在 0.2.3-alpha.4 上回归；本次只针对 0.2.2-rc.5。
- 空会话空态没有实际入口可到达，只有代码级容错，未做视觉验收。
- 尚未覆盖图片附件、文件卡片、子代理过程、压缩摘要、工具错误态的完整视觉。
- A 变体的时间/复制页脚按 ChatGPT 习惯 hover/focus 显示；触屏默认不可见，是设计取舍而非缺陷。
- 390px 下宿主 composer 的 trailing 控件仍有 73px 横向溢出；原生 Chat 同样存在，需宿主侧修复，不应由本插件掩盖。
- 尚未做无障碍全面审计；原型只保证按钮有可读标签、焦点可见、键盘可操作。
- 尚未安装到当前 desktop profile；验证只使用虚拟 DSH 临时 profile。
- 正式插件应改用官方 Markdown 渲染面（若后续开放），并移除原型切换条与 `order: -10`。

## 8. 实机验收结果（2026-12-08 补充）

环境：虚拟 DSH，客户端包 0.2.2-rc.5，真实 DeepSeek 模型会话；插件以 `dsh-cgpt-stream-0.1.0.tgz` 安装。启动器为 `dsh-deep-ptc-mode/lib/preview.mjs`，CLI 为 npm 安装的 `@deepseek-ai/dsh@0.2.2-rc.5`。

### 8.1 结论

原型满足本次验收：真实会话、逐字流式、工具结果、三风格、深色、贴底与回到底部均可用。A2 通过；未完成项都是明确的后续范围，不是阻塞项。

### 8.2 逐字流式

- 发送一条要求约 500 字连续正文的真实消息；发送前助手条目数 2，助手先输出 3.3k 字思考，随后正文开始到达。
- 28.4s 首块正文 26 字出现，之后约 4.1s 内采样到 93、139、184、225、257、298、336、377、408、470、530、568、612、658、660 字；最终稳定在 660 字。
- 流式期间 `.cgpt-cursor` 与「生成中」标签同时存在，结束后消失；不是一次性渲染。
- 证据：`.tools/shots/30-fresh-first.png`（26 字 + 光标）、`31-fresh-mid.png`（139 字）、`32-fresh-done.png`（660 字完成态）。

### 8.3 自动贴底与回到底部

- 126 个流式采样点中，`.scrollBody` 距底距离全部为 0；`scrollTop` 随 `scrollHeight` 从 8 增长到 306，视图持续贴底。
- 向上滚轮 900px 后距底 279，出现「回到底部 ↓」；点击后距底回到 0。
- 修复前曾出现“新回合不跟随”的缺陷：初始 `readPosition` 把尚未滚到底的宿主状态误判为用户主动上滚，之后内容增长不再贴底。修复方式：只有 wheel/touchmove/pointerdown/keydown 等显式手势才允许解除跟随；内容增高、宿主 scroll anchoring 和程序化滚动都不解除；新用户消息到达时强制贴底。

### 8.4 工具结果

- bash 工具卡头部显示真实参数：`{ "description": "Echo test string", "command": "echo cgpt-args-ok" }`，状态「完成 37ms」，展开可看结果正文。
- 修复前 `ToolResultNode.args` 是 `PartialArguments` 惰性视图，`toolArgsRaw` 为空。修复后按 `keys()/text()/value()` 读取，并支持 `args.object` 与 `argsRaw` 回退；错误对象按 `reason → message → code → name` 取文本。

### 8.5 风格、深色、窄屏

| 检查 | 结果 |
| --- | --- |
| A 1153px | 748px 列宽，用户气泡右对齐，绿色强调，贴底 |
| B 1153px | 900px 等宽终端风，时间线圆点与 `›` 前缀，贴底 |
| C 1153px | 820px 卡片，头像/状态 chip/token 页脚，贴底 |
| B/C 横向溢出 | `scrollWidth - clientWidth = 0` |
| 深色 | `body[data-ds-dark-theme]` 下正文、气泡、边框、代码块可读 |
| 390px 插件根 | 宽 383px，根自身横向溢出 0 |
| 390px 宿主 | 原生 Chat 与插件视图均出现 73px 溢出，来源是宿主 composer trailing 控件；不是插件内容 |

证据：`.tools/shots/40-variant-B.png`、`41-variant-C.png`、`42-dark-A.png`、`44-mobile-overflow.png`。

### 8.6 构建与冒烟

- `node build.mjs && npm test`：`smoke: ok`，client.js 70500 字节、CSS 26028 字节。
- `npm pack`：`dsh-cgpt-stream-0.1.0.tgz`，30.8 kB；安装到虚拟 profile 后标签与视图正常加载。
- 期间修复过一个真实根因：Markdown 行内解析器共用模块级正则并在递归粗体时重置 `lastIndex`，会造成反复匹配和内存暴涨；改为每次调用新建正则。

### 8.7 未覆盖

- 空态（无入口可达）、附件/图片、代码高亮、工具错误态、压缩摘要、子代理过程。
- 0.2.3-alpha.4 回归、桌面 profile 正式安装、跨平台浏览器。