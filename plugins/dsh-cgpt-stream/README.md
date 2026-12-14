# dsh-cgpt-stream

一个 **一次性原型**：把当前 DSH 会话渲染成 ChatGPT 风格的流式转录，并提供三种可切换的视觉方案。它不修改会话数据，不接管输入区，也不改变 Agent 行为。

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

## 安装

从本目录构建后安装：

~~~bash
npm test          # 构建 client.js 并跑冒烟断言
npm pack          # 生成 dsh-cgpt-stream-0.1.0.tgz
dsh plugin add ./dsh-cgpt-stream-0.1.0.tgz
~~~

也可以直接安装目录（开发时）：

~~~bash
dsh plugin add /绝对路径/plugins/dsh-cgpt-stream
~~~

装好后重启 DSH，打开任意会话，选择「流式对话」标签。卸载：

~~~bash
dsh plugin remove dsh-cgpt-stream
~~~

## 设计约束

- **只读**：没有自己的存储、网络请求或工具；刷新后所有状态来自会话日志。
- **复用宿主输入区**：不复制输入框，也不重写发送状态机。
- **错误隔离**：视图有 ErrorBoundary；单个节点数据不合法时降级为空，不拖垮整个会话页。
- **Markdown 用宿主的**：正文交给 `@deepseek-ai/dsh-client-ui-primitives` 的 `MarkdownText`（与原生转录同一渲染器：GFM、公式、脚注、代码卡片、增量流式解析），插件只负责把 ```` ```dsh-ui ```` 围栏切出来。不做 `innerHTML`。
- **流式安全**：未闭合的围栏按代码块显示；运行中的工具参数不 `JSON.parse`，落定后才展示结果。
- **样式隔离**：所有选择器都在 `.cgpt-` 命名空间下，主题色走 `--dsw-alias-*` token，深色模式跟随 `body[data-ds-dark-theme]`。

## 已验证 / 未验证

已验证（0.2.2-rc.5 客户端源码 + 虚拟 DSH 真实模型会话）：

- `conversation.view` 注册、标签切换、真实会话消息与工具结果渲染。
- 逐字流式：同一条助手回复在约 4 秒内从 26 字增长到 660 字，光标与「生成中」同步出现；工具结果落定后可展开查看参数（含 `PartialArguments` 惰性读取）。
- 自动贴底：126 个流式采样点距底均为 0；内容增长时跟随，上滚后出现「回到底部」，点击后距离回到 0。
- 三种风格在 1153px 宽度下贴底、无横向溢出；深色 token 可读。
- 390px 窄屏下插件根宽度 383px、自身无横向溢出；原生 Chat 与插件视图都会有宿主 composer 的 73px 溢出，后者不是本插件引入。
- 冒烟断言覆盖快照分组、pending 行、工具状态、dsh-ui 围栏切分（含未闭合围栏）与整视图渲染（空态与消息态）。
- 可访问性树：A/B/C 三种样式下，样式切换、复制、工具调用按钮与对话记录区域都有角色和可访问名称，无未命名交互元素。
- 生命周期边界回归：工具完成但下一段助手未开始时显示「思考中」而非「已完成」；错误/输出上限后的轮次尾仍保留 token 用量，全空轮次的尾同样保留用量（空行显示终态而非「正在生成」）；取消或关闭的重试显示终态；跨轮尾不会污染上一轮助手。

未验证或不支持：

- 空会话空态：DSH 在首条消息前不显示会话标签，实际入口无法到达该分支；空态仅作为容错渲染保留。
- A 变体的页脚在无 hover 设备上通过 `@media (hover: none)` 常显；已在 Chrome 触屏模拟上下文（`hover: none` 命中）验证页脚无需 hover 即可见，尚未在真实触屏硬件上复验（B/C 始终显示）。
- 附件/图片只显示数量，不渲染缩略图；不做代码高亮。
- 不覆盖 `conversation.chat.markdown.fence`，因此不会改变主 Chat 视图中的 Mermaid/数学/自定义围栏。
- 只在 0.2.2-rc.5 实机验证；设计稿 0.2.3-alpha.4 的接口形态一致但未回归。
- 已通过桌面端的本地目录市场（`~/.dsh/local-plugins/cgpt-market-catalog`）安装到当前 desktop profile，宿主热加载成功（274 个插件条目，235 个激活，0 失败）；GUI 中「流式对话」标签的外观尚未截图复验。

## 开发

~~~bash
npm run build     # src/*.js + src/styles.css -> client.js
npm test          # build + test/smoke.mjs
~~~

源码顺序固定为 `00-head`（加载器与工具函数）、`10-data`（快照投影）、`20-markdown`、`25-ui`（dsh-ui 卡片）、`30-tools`、`40-messages`、`50-view`。`build.mjs` 只做拼接和 CSS 注入。

`src/50-view.js` 末尾的 `exports.__test` 是给冒烟测试用的纯函数出口，正式版应删除。

## 归属

原型归属、是否并入正式插件、以及最终视觉方案，均由后续评审决定。当前作为独立包放在工作区 `plugins/dsh-cgpt-stream`，不写入任何 DSH 会话。
