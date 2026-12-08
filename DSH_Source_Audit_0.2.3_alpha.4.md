# DSH 最新源码实现核查：ChatGPT 风格聊天卡片插件接入依据

> 核查日期：2026-12-07，Asia/Shanghai  
> 官方仓库：deepseek-ai/deepseek-harness  
> 固定提交：`da0d9842537f4ce472691d53ad9467eaa5a0b0a8`  
> 对应版本：`0.2.3-alpha.4`，预发布版  
> 补充核查：2026-12-07 再次确认 HEAD 未变，补入 Web 工具视图实际接入点  
> 文档性质：源码核查报告，作为下一次设计修订的依据；不代表插件已经实现或集成通过。

## 1. 核查结论

**当前 DSH 已经具备本项目需要的主要宿主能力：插件装配、聊天节点、Markdown 围栏扩展、工具结果元数据、历史回放、主题、样式生命周期和 Portal。项目应在这些扩展点上实现自己的卡片协议与视觉组件。**

现有 v0.2 的方向基本成立，但接入层需要按源码进一步收紧：

1. 正文内嵌入口确实存在：`conversation.chat.markdown.fence` 是按语言 key 路由的 session 级 HOC。
2. 围栏接口只有 `lang/code/streaming/meta`，没有消息、轮次、角色或稳定围栏身份；不能把这个入口当作完整的业务卡片上下文。
3. Host 工具入口有明确的新契约：`execute` 返回规范业务 JSON，再通过 `output.render` 与 `output.presentationMeta` 分别生成可读内容和展示元数据。
4. DSH 已有原生行动卡，但每轮只收第一张合法卡，放在轮次结束后的回答尾部；通用多张内联图表仍需本项目自己的展示协议。
5. 普通比较表、宽表横滚、图片预览、代码工具栏等已有实现，应优先复用。
6. ChatGPT 风格需要处理正文、消息、输入区和卡片之间的整体关系；只改变卡片圆角无法完成目标。
7. 源码事实与设计建议在本文分开说明。尚未确认用户本机安装版本，也没有声称该版本已经在用户 Windows 环境运行验证。

依据：[S01]、[S09]、[S13]、[S21]、[S31]、[S36]。

## 2. 版本和核查范围

本次读取时，官方 `master` HEAD 是 `da0d9842537f4ce472691d53ad9467eaa5a0b0a8`，提交时间为北京时间 **2026-12-05 20:54:56**，提交说明为发布 `0.2.3-alpha.4`。

官方发布列表最新条目为 `dsh-v0.2.3-alpha.4`，发布时间为北京时间 **2026-12-05 22:16:33**，标记为 **Pre-release**。

- [固定提交](https://github.com/deepseek-ai/deepseek-harness/commit/da0d9842537f4ce472691d53ad9467eaa5a0b0a8)
- [发布说明](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.2.3-alpha.4)

本文阅读了与项目相关的 Host、Client、CSS、类型和测试实现，重点是聊天渲染、插件运行时、事件与现有卡片链路。它不是对整个仓库每一个模块的完整审计，也不包含对既有 memory 插件的迁移分析。

**验证级别：源码及测试断言检查。没有安装依赖、编译插件、运行测试、启动 DSH 或进行浏览器像素验收。** 源码中的既有测试用于确认预期契约，不等于本轮测试通过。

## 3. DSH 的实际分层

| 层 | 主要源码位置 | 实际责任 | 本项目如何使用 |
|---|---|---|---|
| 插件装配 | Cordis Loader、`client/modules` | 根据实际 Loader 条目生成浏览器模块图，下载、激活、更新和卸载 | 卡片进入正常插件装配 |
| Host 业务 | `core/agent-loop`、`core/tools`、Session 相关包 | 模型执行、工具执行、日志和业务事实 | 数据获取、业务动作交给 Host |
| Client 数据 | `api/session-controller/src/client` | 会话对象、窗口、瞬时流、重连基线 | 使用宿主会话数据 |
| Conversation | `client/ui-conversation` | 事件装配为节点、输入区和共享会话框架 | 注册业务 Definition，复用输入和历史 |
| Chat | `client/ui-chat` | Chat target、节点渲染、正文、过程和滚动交互 | 注册精确节点或 fence 扩展 |
| Slot 核心 | `client/ui-slots` | 无 React 的声明、注册、冲突和级联清理 | 不另建全局插槽系统 |
| React 集成 | `client/ui-renderer` | `ctx.slots` 服务、React 绑定、错误边界、样式和 Portal | 通过宿主挂载组件 |
| 基础 UI | `client/ui-primitives` | Markdown、按钮、菜单、图片、代码等 | 在允许的公共面上复用 |
| 视觉与适配 | `client/ui-theme`、`ui-responsive`、`ui-layout` | 主题 token、媒体查询、文档与布局 | 卡片继承主题并响应实际容器 |

这里有一个重要区分：**`ui-slots` 提供纯注册核心，`ui-renderer` 才提供真实的 `ctx.slots` 服务和 React 渲染。** React 组件不直接承担 Session 业务规则。源码与 Client 开发约束均要求组件通过 owner props、框架生成的 hooks、声明 store 和注入回调获取数据。[S06] [S07] [S60]

## 4. 插件从哪里加载：Host 和 Client 各自做什么

### 4.1 Host 从实际 Loader 条目发现浏览器部分

`ClientModuleRegistry` 监听 Cordis 的 `internal/plugin`，初次扫描 `ctx.loader.entries()`，合并变更后重新协调 Client graph。它解析包的 `package.json`、`dsh.client` 和 `exports["./client"]`，并向 Web 页面注入启动图。[S02]（691–739、931–957）

因此，“npm 包存在于磁盘”不等于“该 UI 插件已启用”。插件必须进入 DSH 的配置装配，并带有可解析的浏览器入口。

同一个包如果同时来自不同 active Loader sources，当前实现会拒绝来源歧义；被禁用的条目不会按普通活跃插件导出浏览器面。[S02]（1084–1166）

### 4.2 浏览器先登记模块，再运行插件

浏览器 bundle 到达后先登记 factory。模块系统在 import/require 时材料化 factory，缓存 exports，记录 owner、依赖和样式 metadata。Cordis 再按服务依赖决定插件何时运行 `apply`。[S04]（252–309、458–531）

这意味着：

- 模块已经下载，不等于插件已经激活。
- 同步模块请求与服务依赖是不同机制。
- 不能用“声明了服务 inject”弥补构建产物里缺失的共享模块。
- 也不能用“包已经 import”代替等候目标 Slot 声明。

### 4.3 四种容易混淆的 inject

| 写法 | 单位 | 解决的问题 |
|---|---|---|
| `dsh.client.inject` | 包名 | Client graph 的包依赖到达 |
| `export const inject = [...]` | 服务名 | Cordis 激活时等待依赖服务 |
| `ctx.slots.inject(slotName, callback)` | Slot 声明 | 声明存在时安装贡献，消失时清理 |
| `slots.register({ inject: ... }, Component)` | 组件注入面 | 从 apply 闭包提供数据、回调或框架绑定的数据源 |

原生 math/diff 层就是先 `ctx.slots.inject` 等待 `conversation.chat.markdown.fence`，再注册对应语言组件。[S07] [S17]

### 4.4 卸载与更新是完整生命周期

`entries.ts` 的 replacement 顺序包含新代码 prefetch、旧配置解绑、等待旧 fiber teardown、释放旧 module records、import 新模块、refresh 和等待激活。旧 records 在需要时继续存活，因此旧运行时清理结束前，旧 CSS 可以保留。[S05]（266–279）

**项目含义：**插槽、监听器、observer、定时器和局部资源应归入 Cordis effect 或 React 生命周期。模块顶层长期挂监听器、手动创建独立 React root，会绕开已有的卸载机制。

## 5. 从模型输出到聊天显示：两种事实通道

### 5.1 瞬时流与持久日志

`AssistantStreamAttempt.push` 把同一个 chunk 同时交给累积器、内容装配器和 live frame。最终 `settle` 的顺序是：**先 append 持久事件，成功后再发布 end frame**。无法提交时发送 abandoned 结束。[S26]（60–109）

持久结算包括：

- `assistant/message`：已提交的助手消息。
- `assistant/attempt`：未形成正常 model-visible 消息的失败、重试、中断等 attempt 记录。

二者不能混为成功回答。live attempt identity 也不能独立承担跨重启业务卡片 ID。

### 5.2 Client 已处理断线接续

`ClientAssistantStream` 接收 durable window 与 live frames。重连可由 baseline 重建仍在运行的前缀；缺帧、index 不匹配或结算不一致会进入 rebaseline。[S27]

当前实现还有细分：

- 成功消息在 stream end 发布，live chunks 暂留到对应 `step/end`。
- 中断消息和失败 attempt 在 end 时更早清理对应 transient 状态。
- Client-only `assistant/live-chunk` 使用 durable seq 间的分数位置，不是独立持久日志事件。

**项目含义：**不再自己监听 token、寻找“最后一条消息”并替换 DOM；不另建一套卡片专用聊天流恢复器。卡片从宿主已经对齐的数据进入渲染层。[S26] [S27]

## 6. ConversationNode 如何从事件构建

### 6.1 Definition 的职责

一个 `ConversationNodeDefinition` 大致承担：

1. `match(event)`：只看当前事件，得到稳定业务 id 与 start/update 角色。
2. `start`：从当前窗口内最早的 start 创建状态。
3. `update`：按逻辑 seq 累积后续匹配。
4. `buildViewNode`：把状态转换成某个 target 的视图节点。

上下文由 `(kind, id)` 聚合；`context.key` 由引擎产生，节点必须保留这个 key，不能由组件随机生成。[S28] [S29]

### 6.2 部分历史必须正确解释

只加载到 update、还没加载到 start 时：

- state 可以尚未初始化；
- 引擎仍可调用 `buildViewNode`；
- Definition 可以选择不显示，也可以明确显示 pending placeholder；
- prepend 加载到更早 start 后再按序 replay。

因此不能写成“没有 start 就框架强制完全不显示”。反过来，若日志顺序中 update 在前，之后却 append 一个更晚的 start，这会被视为错误生命周期。[S29]（656–789）[S54]（1028–1065）

### 6.3 已显示节点不能随意消失

已物化节点的增量更新不能通过返回 null 撤回。需要撤下时应保持 key，转为 `visibility: 'hidden'`；否则当前实现会触发 `ConversationUpdateError` 并重建已加载窗口。原生 question 节点可作为参照。[S29]（1054–1068）[S35] [S54]（1920–1954）

### 6.4 exclusive 不是全局去重按钮

exclusive claim 的范围是同一个 target 中的事件归属。同 target 的两个 exclusive claims 会冲突；其他 target 或无 target 的状态 Definition 仍可能接收事件。[S29]（588–626）

**项目含义：**只对明确属于自己的工具、消息来源或业务对象认领事件。为消除重复卡片而抢占所有 `tool/result`，会隐藏不属于本插件的原生结果。

## 7. 当前 Chat 的真实渲染调用链

```mermaid
flowchart TB
  E["持久事件与 live frames"] --> S["Client Session"]
  S --> A["Conversation assembler"]
  A --> N["Chat 节点和分组"]
  N --> V["ChatView 与 ChatFlow"]
  V --> R["conversation.chat.node"]
  R --> M["AssistantMarkdown"]
  M --> P["MarkdownText"]
  P --> D["renderCode 与 MarkdownFenceSeat"]
  D --> H["按语言选择 fence HOC"]
  H --> C["插件组件"]
  H --> F["默认代码 children"]
```

关键位置：

| 文件 | 位置 | 作用 |
|---|---:|---|
| `ui-chat/src/client/apply.ts` | 244–268 | 声明 flow、keyed node 与 fence HOC |
| `chat/ChatView.tsx` | 119–127、287–298 | Provider 覆盖聊天流，把 fence.lang 交给 Slot |
| `chat/AssistantNodeView.tsx` | 50–64 | `status === 'running'` 变成正文 streaming |
| `chat/AssistantMarkdown.tsx` | 79–109 | text 与 reasoning 分派 |
| `markdown/MarkdownText.tsx` | 189–217 | 完整/增量渲染 |
| `markdown/render.tsx` | 418–465 | code AST → MarkdownFenceSeat → delegate |

实际源码名是 `MarkdownText`、`MarkdownFenceSeat` 和 `FenceCodeBlock`，这条链路没有一个需要我们寻找的统一 `CodeFence` 组件。[S09] [S10] [S11] [S12] [S14] [S15]

## 8. 围栏接入：能做什么，缺少什么

### 8.1 当前接口

```ts
interface MarkdownDelegateFenceInfo {
  readonly lang: string
  readonly code: string
  readonly streaming: boolean
  readonly meta?: string | undefined
}
```

`meta` 是 Markdown 信息字符串的余部，不是已经解析好的业务 metadata。[S13]

分派还有实际条件：[S14]（418–465）

- 空内容围栏不进入 delegate。
- 没有语言的围栏不进入 delegate。
- 语言以字母、数字、下划线、连字符组成的前缀提取，再转为小写。
- `DSH-CARD` 可归一为 `dsh-card`。
- 含点或加号的语言名可能被截断，因此协议 key 应选择当前解析器支持的命名。
- 宿主在 delegate 外提供 fence seat 与块间距。

### 8.2 streaming 不等于围栏未闭合

这里的 streaming 是所属 Markdown 文档的状态。即使某个 fence 已经闭合，后面的回答仍在生成时，它仍可能收到 `streaming: true`。

首版若采用“文档完成后再解析完整 JSON”，可以直接参照内置 math HOC：

```tsx
return streaming ? children : <FenceMathBlock code={code} />
```

这是原生源码已有的策略。[S18]（21–23）

如果项目要求围栏一闭合就显示卡片，就需要另行定义并验证完整性判断；现有 owner props 没有 `closed` 字段。

### 8.3 不能凭围栏 owner 得到业务身份

当前没有：

- messageId；
- turnId / attemptId；
- role 或正文/思考来源；
- 跨刷新稳定的 fenceId。

内部确有以 source offset 维护的 React key，但没有透出为这个公开 owner 协议。React key 的当前实例稳定性也不等于持久业务身份。[S13] [S16]

**建议：**纯阅读、展开、排序这类本地交互可以采用 fence；需要准确来源、可回放状态和真实业务操作的卡片，优先采用持久结果/业务节点入口。不能把模型写入 JSON 的 id 直接当成 Host 已确认的授权对象。

### 8.4 默认 reasoning 也会经过此入口

`ChatView` 的 Markdown provider 覆盖整个 Chat flow。默认展开后的 reasoning body 使用 `MarkdownText`，因此其中相同语言的围栏也可能调用插件；围栏 owner 没有来源字段供其直接区分。[S10] [S12] [S19]

默认用户正文则通过 `conversation.user.text` 的业务节点和 `UserTextRun`，不会按同样方式调用 Markdown fence。[S20]

**设计待定项应写成：是否允许思考区显示卡片，以及通过哪个已验证接入面执行该规则。** 不能把“只按 lang 注册”描述为“天然只处理最终助手正文”。

### 8.5 解析失败必须在组件内处理

HOC 的错误边界有一个影响很大的行为：

- 某个 occurrence 的 layer throw 后，回退到它的 inner children；
- 其他 occurrence 仍正常；
- 该 occurrence 挂载期间会持续降级；
- owner props 后续变正确也不自动重试；
- 卸载再挂载才会重试。[S08]（454–490、1190–1260）[S49]（212–275）

因此下面是反例：

```tsx
// 反例：不完整 JSON 会逃到宿主 sticky ErrorBoundary。
const document = JSON.parse(code)
return <Card document={document} />
```

推荐控制流如下，属于项目示意而非已编译实现：

```tsx
if (streaming) return children
const parsed = safelyParseCard(code)
if (!parsed.ok) return children
return <Card document={parsed.value} />
```

`safelyParseCard` 要覆盖 JSON 语法、版本、判别类型及数据结构；它的正常失败返回结果，不抛给宿主作为流式控制信号。

## 9. Markdown 底层已有的能力

### 9.1 增量解析

当前渲染不是每个 token 都用一套独立 React Markdown 应用重建整篇回答。源码使用 mdast 解析和自己的 React renderer；流式保留冻结前缀与末尾不稳定块，`UNSTABLE_TAIL_BLOCKS = 2`，顶层开放 fence 另有按行推进机制。[S15] [S16]

结束后重新完整解析，以完成数学、引用和脚注等文档级处理。跨冻结边界的引用在流式阶段可能暂时保留原文，settled 后恢复。

不能宣称整条路径严格 O(新增字符)：源码仍对前缀执行一致性检查。也不能从宿主 Markdown 增量实现推断卡片 JSON 已自动具备增量解析。

### 9.2 原生比较表与宽表

当前实现：[S14]（529–557）[S38] [S39]

- 语义化 `table/thead/tbody`；
- 至少 4 列且不在 blockquote 中时标为 `md-table-wide`；
- wrapper 局部横向滚动，wide wrapper 可获得键盘焦点；
- 窄表自然换行；
- 宽表在空间允许时从正文左边界向右侧空余区域扩展；
- Chat 滚动容器本身裁掉横向溢出，避免整页横滚。

**项目取舍：**普通静态比较优先原生 GFM 表格。排序、筛选、选择、图表联动、特殊单元格和大数据窗口化，才进入专用组件设计。

### 9.3 图片、代码、链接

已存在图片预览、失败占位、文件路径解析、外链 opener、代码复制、换行开关、未知语法降为普通代码，以及 math/diff/patch 围栏层。[S10] [S14] [S17] [S18]

原始 HTML 默认按文字呈现，或由 omitHtml 省略，不作为模型 markup 直接执行。[S14]（376–378）

自定义卡片 JSX 不会自动继承 Markdown renderer 的 URL、文件和图片处理逻辑。自有链接/图片组件需要复用相应能力，或在自身边界实现与其用途相符的规则。

## 10. Host 工具结果：按最新 output 契约接入

### 10.1 execute 返回业务值

当前 `ToolDefinition` 要求 `output`：

```ts
interface ToolOutputDefinition {
  readonly schema: JsonSchemaNode
  render(args: unknown, value: JsonValue): ContentBlock[]
  presentationMeta?(args: unknown, value: JsonValue): JsonValue
}
```

`execute(args, exec)` 返回 canonical、lossless JSON value。成功路径由 `createSuccessResult` 依次执行 snapshot、schema 校验、deepFreeze、render 和 presentationMeta 投影。[S21]（18–25、56–70）[S22]（671–700）

因此不能把 `execute` 随意返回的 `{content, meta}` 当作已经归一化的最终工具结果；在这个接口中它首先仍是业务 value。

### 10.2 一份规范数据，两份输出

```mermaid
flowchart TB
  Q["工具 execute 返回业务 JSON"] --> V["snapshot 与 output.schema 校验"]
  V --> D["冻结规范 value"]
  D --> R["output.render"]
  D --> M["output.presentationMeta"]
  R --> C["可读 ContentBlock"]
  M --> J["展示 JSON"]
  C --> L["持久工具结果"]
  J --> L
  L --> U["Client 节点与组件"]
```

本项目示意：

```ts
output: {
  schema: canonicalResultSchema,
  render: (_args, value) => [
    { type: 'text', text: readableSummary(value) },
  ],
  presentationMeta: (_args, value) => ({
    namespace: 'dsh-chat-cards',
    schemaVersion: 1,
    document: toCardDocument(value),
  }),
},
execute: async (args, exec) => queryCanonicalData(args, exec.signal),
```

其中 namespace、schemaVersion、document 是**本项目建议的协议**，不是 DSH 内置的通用卡片 schema；上面是接口示意，没有经过实际编译验证。

关键结论和必要来源要进入可读 content。只把内容放在 meta、组件私有字段或图片里，停用插件后就不能保证普通结果仍可读。

### 10.3 meta 的持久链路确实存在

| 调用方式 | 持久事件 | 身份与元数据 |
|---|---|---|
| Native 工具调用 | `tool/result` | callId 对应结果，保存 result.meta |
| PTC 嵌套调用 | `tool/ptc-dispatch` | root/parent/subCallId 等关联，保存 meta |
| Web Chat 工具节点 | 原始事件派生 | rootResult/childResult 保留 meta，进入 node.data |

依据：[S23]（243–265）[S24]（599–623）[S25]（120–181、341–377）

但“数据能到 Client”与“Web 已知道画什么图”是两回事。Host `presentResult` 与 Web React renderer 是不同呈现路径。项目仍要注册自己的 renderer/Definition，或使用已验证的工具展示扩展点。

### 10.4 两种 meta 必须区分

| 字段 | 类型 | 来源 | 用途 |
|---|---|---|---|
| fence owner 的 `meta` | string，可选 | Markdown 信息字符串 | 需要本项目自行解释 |
| ToolResult 的 `meta` | JsonValue，可选 | `output.presentationMeta` | 持久化展示数据，由各消费者窄化 |

Schema 校验可以证明结构符合协议，不能证明模型生成的事实、来源或权限天然真实。

### 10.5 补充核查：Web 工具结果已有直接的 toolview 扩展点

同日再次核对官方 master，HEAD 与发布版本没有变化。本次进一步读到实际 Web 工具视图接线，补齐前文“注册 renderer/Definition 或工具扩展点”的具体选择。

**只改变某个工具在原位置的呈现时，优先检查 `tool.call.toolview`，不必默认新建 ConversationNodeDefinition。**

`ui-tool/src/client/apply.ts` 把 `conversation.chat.node` 中的 `tool-call` 注册为 `ToolCallTree`，由该入口声明子 Slot：[S61]

```ts
'tool.call.toolview': {
  kind: 'keyed'
  scope: 'session'
  owner: ToolCallOwnerProps
}
```

`ToolCallTree` 根据当前调用的 wire tool name 使用 `entryKey: toolName` 路由，同时由宿主提供 `GenericToolCard` 作为没有对应注册时的 fallback。已有 `web_search/web_fetch`、`read`、文档工具等专用视图，都是按工具名注册到这里。[S62] [S63] [S64] [S68] [S69]

可参照的注册形态如下；这是接入结构示意，尚未编译为本项目插件：

```ts
ctx.slots.inject('tool.call.toolview', () =>
  ctx.slots.register({
    name: 'tool.call.toolview',
    key: 'project_data_query',
  }, ProjectDataToolView)
)
```

`project_data_query` 是示例工具名，必须换成 Host 实际注册、线上事件使用的工具 wire name。拼写不一致不会匹配。

### 10.6 toolview 获得哪些真实数据

`ToolCallViewProps` 已从 `@deepseek-ai/dsh-client-ui-tool/client` 导出为类型，组件接收的 owner 包含：[S62] [S67]

| 数据 | 当前接口的含义 |
|---|---|
| `callId` | 同一次调用各阶段稳定的身份 |
| `toolName` | 实际 wire name，也是 keyed 路由值 |
| `phase: 'preparing'` | 调用正在准备，参数可能仍是部分/惰性读取状态 |
| `phase: 'start'` | 已开始调用的数据 |
| `phase: 'result'` | 已结算的 ToolResultNode，此时可读取 `block.meta` |
| `useDisclosure` | 宿主提供的展开状态 hook |
| `openFile/loadImage` | 文件打开、经宿主授权的图片加载能力 |
| `inspect` | 可用时打开该调用的轨迹检查 |
| `cwd/home` | 路径呈现上下文 |

由此，Host 的 `output.presentationMeta` 到 UI 的具体路径可以写为：

**规范业务 value → presentationMeta → 持久工具事件 → 原生 tool-call 节点 → ToolCallTree → tool.call.toolview → 自有组件。**

组件先按 phase 窄化，再解析结果 meta；不要在 preparing 阶段假设所有调用参数已经是完整对象。它拥有比 fence 更完整的调用身份，但仍需对自己的 metadata 版本与数据结构负责。

### 10.7 keyed 的 fallback 与 fence HOC 不相同

`tool.call.toolview` 是 keyed replacement，不是 HOC 包裹：[S63] [S08]

| 情况 | 当前行为 |
|---|---|
| 对应工具名没有注册视图 | 使用宿主 GenericToolCard |
| 插件卸载，且不存在其他对应候选 | 回到没有注册的通用展示 |
| 已匹配组件主动返回 null | 内容为空，不代表拒绝匹配，也不会自动执行 generic fallback |
| 匹配组件抛异常 | keyed 注册会 abdicate；尝试其余存活候选，全部候选失败时保留错误状态 |
| 识别到自动审批拒绝结果 | ToolCallTree 直接使用通用展示路径 |

`renderFallback` 是 ToolCallTree 内部参数，当前没有作为 `ToolCallOwnerProps` 传给自定义视图。不能仿照 fence 的 `return children` 写法，假设自己拿到了宿主默认工具卡。

**项目含义：**自定义 toolview 应处理 preparing、start、成功、失败、不支持版本及无效 meta 的可读呈现。普通解析失败应在组件内处理；不要靠 throw 或 return null 触发宿主退化。也不要为此从其他 feature plugin 深层导入私有 GenericToolCard。

### 10.8 Native 与 PTC：共用分派路径，不保证同样的展示策略

ToolCallTree 的根调用与递归 subcall 使用同一个 atomic keyed dispatch；所以同名工具的根调用和 PTC 子调用都可能进入相同 toolview。[S63]

但是原生 `webCardModel`、`readCardModel` 明确在 `parentCallId !== undefined` 时不建立其专用富卡模型，而由自己的工具行保留通用输出。[S65] [S66]

因此应区分：

- **路由能力：**根调用和子调用共用 toolview。
- **业务呈现：**是否在嵌套位置显示完整富卡，由具体组件决定。
- **本项目验收：**Native 与 PTC 分别验证，避免嵌套卡片密度、尺寸或重复展示失控。

只有在需要改变事件归属、跨多个调用聚合、建立独立消息身份或将内容放到工具行之外的位置时，才进一步评估自有 ConversationNodeDefinition。这样的选择能保持现有工具树、历史和运行阶段行为。


## 11. 原生 action-cards：业务行动卡，不是完整数据卡系统

### 11.1 当前链路

模型正文中的 `action-card` fenced JSON → Host `actionCardProjection` → Session projection → Client 的 `conversation.chat.turnTail` → 用户点击 typed Remote → Host 验证与动作 → `action-cards/decision` → 回放更新。[S31] [S32] [S33] [S34]

### 11.2 精确限制

| 源码条件 | 对项目的影响 |
|---|---|
| 只读取 assistant 的 text blocks | reasoning 不作为 proposal 来源 |
| 每 turn 只收第一张合法 proposal | 不能承载一轮任意数量的内联数据卡 |
| cardId 使用 assistant message.id | 其身份方案服务于当前单卡业务 |
| 跳过 interrupted、subagent、fork inherited events | 不能直接假设资料卡在所有历史来源中保持 |
| 必须 turn.end 与 closing answer 都存在 | 不适合正文中段或生成过程中的通用图表 |
| 正文 fence 由 HiddenCardBlock 隐藏 | 不是在原 fence 位置画卡片 |
| 未注册 Body 时有 summary/dismiss fallback | 可借鉴可读退化 |
| Host 验证操作，decision 落日志 | 可借鉴真实动作与恢复 |

依据：[S31]（77–130）[S33]（37–56）[S34]（98–148）

### 11.3 适合复用的部分

适合“创建报告、安装插件、启动任务”等回答完成后的行动建议，以及相应的权限、状态、并发处理和重放模式。

不适合直接替代“正文里三张信息卡 + 一张对比表 + 一张图表”的运行时。我们的通用数据卡应使用自己的 key 和协议，不占用原生 `action-card` 语义。

### 11.4 questions 的另一种参考价值

原生问答卡把问题事实、composer 是否展开、发送状态和最终 Host 接纳分开。历史回答节点从事件确定性重建；证据不合法时保留普通结果；需要隐藏已显示节点时保留 key。[S35]

可直接借鉴的原则是：

- 面板关闭不等于业务对象取消；
- 本地按钮变 busy 不等于结果已提交；
- 丢失 RPC reply 不足以证明业务失败；
- replay 只恢复事实，不重新发起业务动作。

## 12. 自适应与整体视觉：源码已经提供哪些基础

### 12.1 聊天列宽不是固定 748px

当前主 Conversation 的宽度轴为：

```css
--dsh-chat-content-width-resolved: var(
  --dsh-chat-user-width,
  clamp(680px, calc(var(--dsh-conversation-column-width) * 0.64), 880px)
);
--dsh-chat-content-width: var(--dsh-chat-content-width-resolved);
--dsh-composer-card-max-width: calc(var(--dsh-chat-content-width) + 32px);
```

嵌入式 Conversation 有独立、随其容器的规则。Chat 的实际 column 另以 `width:100%` 和 max-width 限制在可用区域，因此上述 clamp 的下限不能直接解释为小屏必然横向溢出。[S36]（543–595）[S37]（76–86）

旧注释或个别 fallback 中仍可能出现 748px；项目不应据此写死聊天宽度。

这些数值是**该固定提交的实现**，不是 ChatGPT 官方视觉规范，也不意味着它们都是对外承诺永久稳定的扩展 API。

### 12.2 真正测量卡片的布局盒

`ui-renderer` 的 Slot anchor 使用 `display:contents`，其用途是标识插槽位置与包归属，不提供普通盒模型。[S08]（1390–1425）

因此卡片自身应拥有真实 wrapper：

```css
.cardLayout {
  min-width: 0;
  container-type: inline-size;
}

.cardGrid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 12px;
}
```

这是项目建议的 CSS 示意。图表确实需要像素尺寸时，观察此 wrapper；不要拿 `[data-slot]` 的 anchor 当宽度容器。若只改变列数与间距，优先由 CSS 表达，不必增加 JS 状态。

### 12.3 页面媒体查询与设备类型不是同一件事

`ui-responsive` 提供：

- `useMediaQuery(query)`：随 window.matchMedia 变化。
- `useMobile()`：依据设备类型，页面生命周期内固定，供自动聚焦、软键盘等行为判断。

源码明确要求布局使用宽度条件，不用固定的 mobile 判定代替。[S40]

**对本项目：**卡片布局以实际容器为准；视口级交互可以使用媒体查询；设备行为才使用 mobile。缩放和侧栏变化不应触发模型重新选择组件。

### 12.4 保留宿主输入区

`InputBar` 已包含草稿、上传、发送/排队/steer、停止、输入状态与键盘行为。`conversation.input.left/right`、`input.dock`、`input.overlay`、`composer.dock` 等提供扩展位置。[S58]（289–365）[S59]

视觉对齐可以针对可用主题和受控外观扩展，但不应为了复制一个圆角输入框就丢弃原有发送状态机。

## 13. 主题、CSS、Portal 与 React

### 13.1 主题有正式 owner

`ThemeRuntime` 注册主题、维护 snapshot，并可按 source 叠加 token override。override 需要 light/dark 成对值，后面的层覆盖前面的同名 token，disposer 可以撤销该层。[S41]（364–446）

`ui-layout/theme-presenter.ts` 将主题快照、color-scheme、字体和 token 写到文档。[S42]

插件应消费语义 token 和用户字体设定。是否修改全局主题、正文排版或输入外观，需要与卡片自身样式分开评估影响范围。

### 13.2 CSS Modules 与宿主 scope 是两层不同机制

CSS Modules 为类名提供构建隔离；DSH 的可选样式隔离则由 Loader entry 设置：

```yaml
__unstable_enable_client_isolation: style
```

当前 `scopeStylesheet` 将编译 CSS 包成：

```css
@scope ([data-plugin="package-id"])
  to ([data-plugin]:not([data-plugin="package-id"])) {
  /* package stylesheet */
}
```

关键事实：[S03] [S43] [S44]

- 默认 CSS 不会自动进入该 scope。
- 配置按包及其 records/chunks 生效，依赖包有自己的政策。
- 不支持 @scope 或样式预检失败时，相关 sheet 不安装，不会退回全局生效。
- 顶层 @import/@namespace 需在构建阶段处理。
- scope 限制选择器范围，不切断字体、颜色、CSS 变量的继承。
- 这不是 Shadow DOM，也不是执行不可信代码的权限沙箱。

**设计含义：**隔离的卡片样式包不能天然穿透去重塑其他包的 Chat/Input 内部。若整体外观确需全局覆盖，应作为明确的外观职责管理，优先使用主题和现有稳定扩展面；是否拆成两个内部包是后续设计选择。

### 13.3 样式由 DocumentStyles 管理

`DocumentStyles` 读取 active records 的 `meta().stylesheets`，按依赖关系排序，安装 `<style data-plugin data-path>`，处理同包同路径去重与冲突，并在 records 失活后移除。[S43]

卡片插件不需要另造向 head 永久插 style 的机制。

### 13.4 Portal 必须保留包来源

宿主 `useDocumentPortal()` 对应的实现：

- 目标在主文档 body；
- wrapper 带 `data-document-portal`；
- 每次 commit 读取来源最近的 `data-plugin` 并复制；
- 内容 layout effect 前已挂载；
- 卸载释放 wrapper 和监听器。[S45]（30–56）

适合菜单、详情层和 tooltip。普通 `createPortal(children, document.body)` 不自动补齐这套标记；而保留标记也不等于自动复制卡片局部定义的所有 CSS 变量。

### 13.5 React 共享有实际模块提供者

当前 `ui-react` 是 immediately 行，通过 bundle registration 的 provides 提供 React、JSX runtime、ReactDOM、ReactDOM/client 和 TanStack Virtual；动态 bundle 的默认 external baseline 与其配合。[S46] [S47]

因此：

- 业务卡片不另起一份 React 应用；
- 不自行 bundle 第二套 React；
- 不创建额外全局 React bridge；
- 单写 peerDependencies 不足以证明构建正确，要看真实产物的模块解析。

已有构建产物测试检查真实 hooks、ReactDOM 和 Virtual 的共享实例；部分测试在产物缺失时会跳过，本轮没有执行。provider invalidate 后新实例与旧消费者引用也有明确区别，不能称为任意无缝热换 React。[S48]（168–220）

## 14. 对原 v0.2 设计的修订依据

本节是基于上述源码的**设计建议**，不表示已修改或实现 v0.2。

| 主题 | 应保留的方向 | 应新增或修正的约束 |
|---|---|---|
| 产品目标 | DSH 内复刻完整聊天体验 | 明确复用输入、Session、滚动与历史 |
| 双入口 | 正文 fence + Host 结果/事件 | 把两条入口的数据契约分别写实 |
| fence | 自有语言 key、普通代码 fallback | 无来源和持久身份；reasoning 也可能进入 |
| 流式 | 完成后再呈现首版卡片 | streaming 不是 closed；正常解析失败不得 throw |
| Host 输出 | 结构化结果可回放 | canonical value → render/presentationMeta |
| 元数据 | 自有 versioned document | fence.meta 与 ToolResult.meta 区分 |
| Native/PTC | 共用卡片运行时 | 同时验证 tool/result 和 tool/ptc-dispatch |
| 行动卡 | 借鉴现有交互系统 | 原生 action-card 作为独立适配方向 |
| 普通比较 | 表格优先 | 优先复用当前原生宽表 |
| 身份 | 稳定业务 id | 不采用数组下标、随机 id 或 transient seq |
| 部分历史 | 恢复和重放 | update-only、prepend、hidden 规则写入验收 |
| 自适应 | CSS 与容器优先 | 不测 display:contents 插槽锚点 |
| 状态 | 数据/交互/测量分层 | 布局状态不写成 Session 绘图事件 |
| 样式 | 卡片与整体外观分职责 | scope 按包；依赖样式不自动跟随 |
| React | 复用宿主运行时 | 明确 ui-react provides 与构建产物检查 |

## 15. 正反例

### 15.1 数据比较

**正例：**模型给出一句核心判断，随后用原生 Markdown 表格比较 4 个方案。只有用户需要排序、筛选和图表联动时，才使用自有比较组件。

**反例：**所有表格都包成新 JSON 卡片，重复实现宿主横滚、键盘焦点、复制和浅深主题，却没有新增交互价值。

### 15.2 流式卡片

**正例：**流式阶段保留宿主源码 children；文档 settled 后本地安全解析，校验成功再显示卡片，校验失败保持可读退化。

**反例：**每个 token 都 JSON.parse，异常交给宿主边界，期待内容完整后自动恢复；源码中的 sticky fallback 会使这种期待落空。

### 15.3 工具结果

**正例：**工具返回规范数据；render 生成可读摘要和来源；presentationMeta 生成版本化卡片数据；客户端从已记录结果构建节点。

**反例：**工具只发一个私有 UI 事件，正文只写“见卡片”；刷新或停用插件后结果失去依据。

### 15.4 可执行动作

**正例：**点击后 UI 显示 pending，Host 校验并执行，最终以持久 decision/result 更新；历史回放只重建状态。

**反例：**点击按钮立即将业务标记为完成；重载组件时再执行一次请求；网络回复丢失就直接判断任务失败。

### 15.5 自适应

**正例：**同一份数据在卡片 wrapper 内用容器规则换列；表格局部横滚；图表按实际盒宽重绘；排序与展开状态不因宽度变化丢失。

**反例：**通过 window.innerWidth 判断所有卡片列数；每次 resize 让模型重新生成 JSON；把 [data-slot] 当尺寸盒；通过改 key 强制刷新全部卡片。

### 15.6 整体外观

**正例：**先对齐正文宽度、字号、行高、消息气泡和输入区，再让卡片继承同一套视觉规则。

**反例：**只在卡片里复制 ChatGPT 配色和圆角，外围仍是另一套密度与间距，导致同一条消息看起来像嵌入了独立应用。

## 16. 现有测试给出的证据与本项目仍需验收的内容

| 源码测试 | 已阅读的关键断言 | 不能由此推断的结果 |
|---|---|---|
| [S50] fence delegate | 小写语言、meta、空/无语言跳过、流式更新 | 本项目 schema 已正确 |
| [S51] fence slot | math settled/streaming、diff、普通代码 fallback | 本项目插件已能加载 |
| [S49] HOC slots | 每 occurrence 容错、挂载期间不重试、key/order 行为 | 无需自行处理解析错误 |
| [S52] tools | canonical output 必需、meta 投影、value/content 替换行为 | 自有数据来源真实可靠 |
| [S53] assistant stream | baseline、结算、step end 清理和 rebaseline | 已通过真实断网验收 |
| [S54] assembler | update-only、prepend、exclusive、hidden | 任意 Node Definition 都可正确恢复 |
| [S55] action projection | 每轮首张合法卡、fork/subagent/interrupted 排除 | 原生行动卡等价通用资料卡 |
| [S56] action UI | turn ended/closing 条件、Body 和丢失回复呈现 | 自有业务动作已幂等 |
| [S57] module styles | scoped 包与 global 依赖区别、非法 scope 拒绝 | 任意第三方 CSS 都天然隔离 |
| [S48] React artifact | 共享运行时、provider 变更行为 | 本项目实际构建没有第二份 React |

下一次实际实现应针对项目新增行为验证：自有协议、格式错误退化、正文/思考来源策略、Native/PTC、部分历史、跨会话状态、数据体积、动作恢复、卸载、深浅主题和真实容器变化。

ChatGPT 视觉对齐还需要固定参考截图、内容、字体、DPR 和视口后做浏览器比较。本轮源码核查没有作出像素一致的结论。

## 17. 后续工作的实际顺序

基于已验证扩展面，下一步应先完成一条最小原生链路，而不是同时铺开全部组件：

1. 固定目标 DSH 本机版本及其实际包/Slot 契约。
2. 在独立插件中验证一个自有 fence key、受控 JSON、合法卡片与源码退化。
3. 同时验证一个规范工具结果，经 render/presentationMeta 落日志并在 Client 恢复。
4. 以“结论正文 + 原生比较表 + 一张交互卡 + 原生输入区”形成完整视觉样本。
5. 再增加图表、筛选、交互状态恢复、行动卡适配和更复杂内容选择。

本次源码核查完成后，v0.2 可以据此做有证据的修订。当前最清楚的职责划分是：**DSH 负责装载、执行、会话、回放与挂载；项目插件负责受控卡片协议、内容组织、卡片组件、适配规则及 ChatGPT 风格视觉。**

## 附录 A：固定提交源码索引

以下链接全部固定到本次提交，避免后续 master 漂移。行号在正文中用于阅读定位；源码实现与未来公开 API 承诺应分别对待。

| 索引 | 文件 | 主题 |
|---|---|---|
| [S01] | `docs/architecture.md` | 整体架构与扩展归属 |
| [S02] | `packages/client/modules/src/index.ts` | Host 侧 ClientModuleRegistry |
| [S03] | `packages/client/modules/src/client/manifest.ts` | Client 清单和 isolation 解析 |
| [S04] | `packages/client/modules/src/client/system.ts` | 浏览器模块系统 |
| [S05] | `packages/client/modules/src/client/entries.ts` | 插件替换与卸载顺序 |
| [S06] | `packages/client/ui-slots/src/client/index.ts` | SlotCore 纯注册核心 |
| [S07] | `packages/client/ui-renderer/src/client/registry.ts` | ctx.slots 与 effect 生命周期 |
| [S08] | `packages/client/ui-renderer/src/client/scoped-slots.tsx` | Slot/HOC 渲染、错误边界与 DOM 锚点 |
| [S09] | `packages/client/ui-chat/src/client/apply.ts` | Chat 注册与子插槽声明 |
| [S10] | `packages/client/ui-chat/src/client/chat/ChatView.tsx` | ChatView 与 Markdown delegate |
| [S11] | `packages/client/ui-chat/src/client/chat/AssistantNodeView.tsx` | Assistant 节点到正文 |
| [S12] | `packages/client/ui-chat/src/client/chat/AssistantMarkdown.tsx` | 正文和 reasoning 分派 |
| [S13] | `packages/client/ui-primitives/src/client/markdown/MarkdownDelegate.tsx` | 围栏 owner props |
| [S14] | `packages/client/ui-primitives/src/client/markdown/render.tsx` | mdast 到 React、围栏和表格 |
| [S15] | `packages/client/ui-primitives/src/client/markdown/MarkdownText.tsx` | 完整与流式 Markdown 渲染 |
| [S16] | `packages/client/ui-primitives/src/client/markdown/incremental.ts` | 增量解析与冻结前缀 |
| [S17] | `packages/client/ui-chat/src/client/fence/register.ts` | 内置 math/diff/patch 注册 |
| [S18] | `packages/client/ui-chat/src/client/fence/FenceLayers.tsx` | 内置围栏 HOC 实现 |
| [S19] | `packages/client/ui-chat/src/client/chat/ReasoningContent.tsx` | 思考区 Markdown |
| [S20] | `packages/client/ui-conversation/src/client/user-text/UserText.tsx` | 默认用户文本路径 |
| [S21] | `packages/core/tools/src/contracts.ts` | canonical output 与 presentationMeta |
| [S22] | `packages/core/tools/src/pipeline.ts` | 工具输出验证和投影 |
| [S23] | `packages/core/tools/src/batch.ts` | Native 工具结果落日志 |
| [S24] | `packages/core/tool-registry-ptc/src/ptc.ts` | PTC 子调用结果落日志 |
| [S25] | `packages/client/ui-chat/src/client/conversation-nodes/tool.ts` | 工具事件到 Chat 节点 |
| [S26] | `packages/core/agent-loop/src/assistant-stream.ts` | Agent 瞬时流与持久结算 |
| [S27] | `packages/api/session-controller/src/client/sessions/assistant-stream.ts` | Client 流接续与重建 |
| [S28] | `packages/client/ui-conversation/src/client/contract/conversation.ts` | ConversationNodeDefinition 契约 |
| [S29] | `packages/client/ui-conversation/src/client/conversation/assembler.ts` | Conversation 装配与回放 |
| [S30] | `packages/client/ui-conversation/src/client/conversation/assembly.ts` | Session binding 与 feed |
| [S31] | `packages/interaction/action-cards/src/projection.ts` | 原生行动卡提取与回放 |
| [S32] | `packages/interaction/action-cards/src/index.ts` | 原生行动卡 Host 操作 |
| [S33] | `packages/client/ui-action-cards/src/client/mount.ts` | 原生行动卡 Client 注册 |
| [S34] | `packages/client/ui-action-cards/src/client/Card.tsx` | 原生行动卡呈现条件 |
| [S35] | `packages/client/ui-user-questions/src/client/question-reply.ts` | 原生问答节点与回放 |
| [S36] | `packages/client/ui-conversation/src/client/skeleton/ConversationRoot.module.css` | 聊天列和输入区共同宽度轴 |
| [S37] | `packages/client/ui-chat/src/client/chat/ChatView.module.css` | 正文列与滚动容器 |
| [S38] | `packages/client/ui-chat/src/client/chat/AssistantMarkdown.module.css` | 助手排版和宽表扩展 |
| [S39] | `packages/client/ui-primitives/src/client/markdown/MarkdownText.module.css` | 表格横滚和 fence 间距 |
| [S40] | `packages/client/ui-responsive/src/client/index.ts` | 媒体查询与设备类型标准 props |
| [S41] | `packages/client/ui-theme/src/client/index.ts` | 主题注册和 token override |
| [S42] | `packages/client/ui-layout/src/client/theme-presenter.ts` | 主题快照到文档样式 |
| [S43] | `packages/client/ui-renderer/src/client/styles/document-styles.ts` | CSS 安装与卸载 |
| [S44] | `packages/client/ui-renderer/src/client/styles/style-scope.ts` | 原生 CSS scope |
| [S45] | `packages/client/ui-renderer/src/client/document-portal.tsx` | 保留包来源的 Portal |
| [S46] | `packages/client/ui-react/tsdown.config.ts` | 统一 React 模块提供者 |
| [S47] | `packages/client/web/src/platform.ts` | 动态 Client bundle 共享模块基线 |
| [S48] | `packages/client/ui-react/tests/client-bundle.client.spec.ts` | 共享 React 构建产物测试 |
| [S49] | `packages/client/ui-renderer/tests/hoc-slots.client.spec.tsx` | HOC 错误与实例生命周期测试 |
| [S50] | `packages/client/ui-primitives/tests/markdown-fence-delegate.client.spec.tsx` | 围栏分派与流式测试 |
| [S51] | `packages/client/ui-chat/tests/fence-slot.client.spec.tsx` | Chat 围栏组合测试 |
| [S52] | `packages/core/tools/tests/tools.spec.ts` | 工具输出和元数据测试 |
| [S53] | `packages/api/session-controller/tests/assistant-stream.client.spec.ts` | 流结算和重连测试 |
| [S54] | `packages/client/ui-conversation/tests/conversation-assembler.client.spec.ts` | 节点装配和部分历史测试 |
| [S55] | `packages/interaction/action-cards/tests/projection.spec.ts` | 行动卡投影测试 |
| [S56] | `packages/client/ui-action-cards/tests/card.client.spec.tsx` | 行动卡呈现测试 |
| [S57] | `packages/client/ui-renderer/tests/module-styles.client.spec.ts` | CSS 隔离与依赖测试 |
| [S58] | `packages/client/ui-conversation/src/client/contract/slots.ts` | 输入区和 Conversation 插槽 |
| [S59] | `packages/client/ui-conversation/src/client/skeleton/InputBar.tsx` | 原生输入框组件 |
| [S60] | `packages/client/AGENTS.md` | Client 架构和开发约束 |

[S01]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/docs/architecture.md
[S02]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/index.ts
[S03]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/client/manifest.ts
[S04]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/client/system.ts
[S05]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/modules/src/client/entries.ts
[S06]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-slots/src/client/index.ts
[S07]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/registry.ts
[S08]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/scoped-slots.tsx
[S09]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/apply.ts
[S10]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/chat/ChatView.tsx
[S11]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/chat/AssistantNodeView.tsx
[S12]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/chat/AssistantMarkdown.tsx
[S13]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-primitives/src/client/markdown/MarkdownDelegate.tsx
[S14]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-primitives/src/client/markdown/render.tsx
[S15]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-primitives/src/client/markdown/MarkdownText.tsx
[S16]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-primitives/src/client/markdown/incremental.ts
[S17]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/fence/register.ts
[S18]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/fence/FenceLayers.tsx
[S19]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/chat/ReasoningContent.tsx
[S20]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/user-text/UserText.tsx
[S21]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/contracts.ts
[S22]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/pipeline.ts
[S23]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/src/batch.ts
[S24]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tool-registry-ptc/src/ptc.ts
[S25]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/conversation-nodes/tool.ts
[S26]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/agent-loop/src/assistant-stream.ts
[S27]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/api/session-controller/src/client/sessions/assistant-stream.ts
[S28]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/contract/conversation.ts
[S29]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/conversation/assembler.ts
[S30]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/conversation/assembly.ts
[S31]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/interaction/action-cards/src/projection.ts
[S32]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/interaction/action-cards/src/index.ts
[S33]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-action-cards/src/client/mount.ts
[S34]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-action-cards/src/client/Card.tsx
[S35]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-user-questions/src/client/question-reply.ts
[S36]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/skeleton/ConversationRoot.module.css
[S37]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/chat/ChatView.module.css
[S38]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/src/client/chat/AssistantMarkdown.module.css
[S39]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-primitives/src/client/markdown/MarkdownText.module.css
[S40]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-responsive/src/client/index.ts
[S41]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-theme/src/client/index.ts
[S42]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-layout/src/client/theme-presenter.ts
[S43]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/styles/document-styles.ts
[S44]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/styles/style-scope.ts
[S45]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/src/client/document-portal.tsx
[S46]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-react/tsdown.config.ts
[S47]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/web/src/platform.ts
[S48]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-react/tests/client-bundle.client.spec.ts
[S49]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/tests/hoc-slots.client.spec.tsx
[S50]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-primitives/tests/markdown-fence-delegate.client.spec.tsx
[S51]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-chat/tests/fence-slot.client.spec.tsx
[S52]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/core/tools/tests/tools.spec.ts
[S53]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/api/session-controller/tests/assistant-stream.client.spec.ts
[S54]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/tests/conversation-assembler.client.spec.ts
[S55]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/interaction/action-cards/tests/projection.spec.ts
[S56]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-action-cards/tests/card.client.spec.tsx
[S57]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-renderer/tests/module-styles.client.spec.ts
[S58]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/contract/slots.ts
[S59]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-conversation/src/client/skeleton/InputBar.tsx
[S60]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/AGENTS.md



## 附录 B：工具视图补充源码

| 索引 | 文件 | 主题 |
|---|---|---|
| [S61] | `packages/client/ui-tool/src/client/apply.ts` | tool-call 节点注册与 toolview 声明 |
| [S62] | `packages/client/ui-tool/src/client/contract/slots.ts` | toolview 类型与 owner 数据 |
| [S63] | `packages/client/ui-tool/src/client/tool/ToolCallTree.tsx` | 根调用及子调用的分派和 fallback |
| [S64] | `packages/client/ui-tool/src/client/tool/toolviews/web-row.tsx` | 原生网页工具视图注册示例 |
| [S65] | `packages/client/ui-tool/src/client/tool/models/web-card-model.ts` | 网页卡模型及嵌套调用限制 |
| [S66] | `packages/client/ui-tool/src/client/tool/models/read-card-model.ts` | 文件卡模型及嵌套调用限制 |
| [S67] | `packages/client/ui-tool/src/client/index.ts` | toolview props 类型导出 |
| [S68] | `packages/client/ui-tool/src/client/tool/toolviews/read-row.tsx` | 文件工具视图注册示例 |
| [S69] | `packages/client/ui-tool/src/client/tool/toolviews/office-row.tsx` | 文档工具视图注册示例 |

[S61]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/apply.ts
[S62]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/contract/slots.ts
[S63]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/tool/ToolCallTree.tsx
[S64]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/tool/toolviews/web-row.tsx
[S65]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/tool/models/web-card-model.ts
[S66]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/tool/models/read-card-model.ts
[S67]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/index.ts
[S68]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/tool/toolviews/read-row.tsx
[S69]: https://github.com/deepseek-ai/deepseek-harness/blob/da0d9842537f4ce472691d53ad9467eaa5a0b0a8/packages/client/ui-tool/src/client/tool/toolviews/office-row.tsx

