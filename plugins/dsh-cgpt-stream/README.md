# dsh-cgpt-stream

一个把当前 DSH 会话渲染成 ChatGPT 风格的流式转录插件，并提供三种可切换的视觉方案。它不修改会话历史，不接管输入区；确认后可将卡片回复回填到当前空草稿。顶部齿轮可即时开关各项功能，设置通过宿主 Host Config 持久化。

> 样式、slot 顺序和调试出口仍按原型阶段约定维护，后续可能调整。

## 它做什么

- 注册一个名为「流式对话」的 `conversation.view` 标签页（当前排在「对话」之后、「轨迹」之前）。
- 直接读取宿主 `useChat` 快照：用户消息、助手流式文本、思考片段、工具调用与结果、中断、上下文压缩、token 用量。
- 复用宿主原生 composer：草稿、上传、发送、排队、停止都由 DSH 负责。
- 提供齿轮设置面板：切换 A/B/C 风格，并即时开关 `dsh-ui` 卡片、OpenUI 卡片、草稿回填、长会话窗口化、复制按钮、工具调用、思考过程与 token 用量；设置写入插件 Host Config（`cgpt-stream` 命名空间的 volatile 字段），刷新页面或重载插件后保留。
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

- **会话历史只读**：表单只保留在当前视图，确认回填使用宿主带修订号检查的 `inputActions.insertText`，不调用发送接口。
- **复用宿主输入区**：不复制输入框，也不重写发送状态机。
- **错误隔离**：视图有 ErrorBoundary；单个节点数据不合法时降级为空，不拖垮整个会话页。
- **Markdown 用宿主的**：正文交给 `@deepseek-ai/dsh-client-ui-primitives` 的 `MarkdownText`（与原生转录同一渲染器：GFM、公式、脚注、代码卡片、增量流式解析），插件只负责把 ```` ```dsh-ui ```` 与 ```` ```openui ```` 围栏切出来。不做 `innerHTML`。
- **OpenUI Lang 围栏**：` ```openui ` 按 [Thesys OpenUI](https://github.com/thesysdev/openui) 的语言解析静态子集——语句、位置参数、数组/对象字面量、引用、组件调用——再映射到同一套卡片组件。变量、函数、三元与运算符等超集语法不猜，显示原始源码。解析器内置，取舍见下。
- **流式预览**：在 65,536 码元和 64 层嵌套内，按完整子项预览，未闭合的围栏可以展开原文，但不能回填。闭合后严格按完整源码重新解析。对已闭合且未变化的卡片，后续流式文本不重建卡片。
- **样式隔离**：所有选择器都在 `.cgpt-` 命名空间下，主题色走 `--dsw-alias-*` token，深色模式跟随 `body[data-ds-dark-theme]`。

## OpenUI Lang 示例

在助手消息中使用三个反引号标记的 `openui` 或 `openui-lang` 围栏。每行一条赋值，从 `root` 开始显示；可以先引用、后定义。

~~~text
```openui
root = Card("发布状态", [status, Stats([Stat("通过", 12)]), detail])
status = Callout("全部通过", "success")
detail = Table(["环境", "状态"], [["prod", "ok"]])
```
~~~

这是插件自带的静态组件表，不是完整的 OpenUI 运行时。`Table` 也接受前置标题；其他位置参数见 `src/24-openui.js` 的 `OPENUI_PARAMS`。未闭合的 OpenUI 围栏保留预览提示；不支持的语法、缺失引用、循环或超限会显示原因，可展开查看源码。每段源码最多 65,536 个 UTF-16 码元，最多展开 4,096 个表达式、同时跟随 64 层引用。卡片渲染复用每段 200 个节点、深度 0–8 的限制。表格最多展示 8 列、60 行，图表最多 12 项；超出显示上限或遇到不支持的 dsh-ui 组件时，可展开「查看完整原文」。无法完整展示时不允许回填。

## 交互卡片与草稿

~~~text
```openui
root = Card("发布确认", [channel, area, note, more, reply])
channel = Choices("通道", ["正式", "测试"])
area = Select("地区", ["东区", "西区"])
note = Input("备注", "可选")
more = Collapse("说明", [Text("请在发送前检查通道。")])
reply = Button("预览回复", "draft")
```
~~~

`dsh-ui` 亦可使用 `choices` / `select`（`label`、`options` 字符串列表）、`input`（`label`、`placeholder`）、`collapse`（`title`、`items`）、`button`（`label`、`action: "draft"`）。同一围栏的非空值与按钮标签一起生成纯文本预览。选项只取显示文字，不执行动作。最多 24 个选项、标签和选项各 120 字、单个文本框 1,024 字、回填 4,096 字（按 UTF-16 计）。

点按钮预览 → 核对全文 → 确认回填 → 在原生输入区手动发送。已有草稿、附件、输入忙碌或没有宿主接口时拒绝写入。确认期间编辑草稿或切换会话会使旧确认失效。无持久化表单、网络请求、自动发送或命令执行。

## 为什么不直接打包官方运行时

虚拟 DSH 0.3.0-rc.1 未直接提供 `@openuidev/lang-core` / `react-lang`。实测官方 1.3.0 浏览器产物（esbuild minify、React 外置）仅 `createParser` 就有 500,059 B，`Renderer` 为 526,358 B。相同 150 个 Text 的 Node 解析中位数为 0.118 ms，原有静态解析器为 0.085 ms；在当前组件 schema 下，官方解析器不接受数组根，双参数 Table 也无法与带标题形式共用同一位置签名。保留有界静态解析，不引入第二份运行时。

## 已验证 / 未验证

本次使用无凭据虚拟 DSH 0.3.0-rc.1 和 Chrome，测试插槽提供固定快照，使用真实 `RootView`、宿主 React 和原生输入区。覆盖增量与完整显示、预览、取消、已占用草稿、编辑冲突、双击保护、图表和键盘操作。A/B/C 在明暗主题与 1200 / 390 px 视口均无插件横向溢出。未实发模型请求，也未更换桌面安装包。

冒烟断言覆盖快照分组、pending 行、工具状态、dsh-ui 围栏切分（含未闭合围栏）、OpenUI Lang 组件映射（嵌套、前向引用、环检测、超集语法降级、未闭合围栏）与整视图渲染（空态与消息态）。

历史验证（0.2.2-rc.5 客户端源码 + 虚拟 DSH 真实模型会话）：

- `conversation.view` 注册、标签切换、真实会话消息与工具结果渲染。
- 逐字流式：同一条助手回复在约 4 秒内从 26 字增长到 660 字，光标与「生成中」同步出现；工具结果落定后可展开查看参数（含 `PartialArguments` 惰性读取）。
- 自动贴底：126 个流式采样点距底均为 0；内容增长时跟随，上滚后出现「回到底部」，点击后距离回到 0。
- 三种风格在 1153px 宽度下贴底、无横向溢出；深色 token 可读。
- 390px 窄屏下插件根宽度 383px、自身无横向溢出；原生 Chat 与插件视图都会有宿主 composer 的 73px 溢出，后者不是本插件引入。
- 可访问性树：A/B/C 三种样式下，样式切换、复制、工具调用按钮与对话记录区域都有角色和可访问名称，无未命名交互元素。
- 生命周期边界回归：工具完成但下一段助手未开始时显示「思考中」而非「已完成」；错误/输出上限后的轮次尾仍保留 token 用量，全空轮次的尾同样保留用量（空行显示终态而非「正在生成」）；取消或关闭的重试显示终态；跨轮尾不会污染上一轮助手。

性能与稳定性：

- 增量投影：相同快照直接返回缓存；流式 token 只重投影最后一个用户消息之后的行，已定稿行对象与 key 不变；新的用户消息追加时保留前缀。
- 视口窗口化：长会话默认只挂载最近 80 行，顶部按钮「加载更早的 N 条消息」每次增加 200 行并保持滚动位置；投影仍保留全部行。
- 同机实测（Node 26，1000 轮 / 2000 行，`node --expose-gc test/bench.mjs 1000`，旧版为 a5d716ae 的 client.js）：每 token 视图渲染 1.63→0.17 ms（约 10 倍）；单 token 投影 1.48→0.15 ms（约 10 倍）；未变化快照 1.49→0.0005 ms（约 2900 倍）；挂载行 2000→80，元素 2019→101（20–25 倍）。冷首屏 1.46→1.58 ms（Node 中受首次全量投影主导，无可信差异）；JS 堆 11.0→11.7 MiB（缓存保留引用数组，DOM 内存差未测）。真实浏览器布局与 React 协调未测。
- 上限：剩余成本是每帧 O(行数) 的节点身份扫描（2000 行约 0.14 ms），这是宿主快照不暴露变更集时保证正确性的代价；要再降数量级需要宿主提供变更提示或按节点订阅，当前不依赖宿主内部字段。
- 降级：宿主共享 UI 模块缺失或改名时仍可加载，Markdown 退为纯文本、复制按钮无动作；中断的助手行保留部分文本并标注「生成被中断」；图表/数据切换带 `aria-pressed`。

未验证或不支持：

- 空会话空态：DSH 在首条消息前不显示会话标签，实际入口无法到达该分支；空态仅作为容错渲染保留。
- A 变体的页脚在无 hover 设备上通过 `@media (hover: none)` 常显；已在 Chrome 触屏模拟上下文（`hover: none` 命中）验证页脚无需 hover 即可见，尚未在真实触屏硬件上复验（B/C 始终显示）。
- 附件/图片只显示数量，不渲染缩略图；不做代码高亮。
- 不覆盖 `conversation.chat.markdown.fence`，因此不会改变主 Chat 视图中的 Mermaid/数学/自定义围栏。
- OpenUI Lang 只实现静态子集：`$变量`、`@函数`、三元、算术/比较以及组件库 schema（LibraryJSONSchema）都不解析，整段按原始代码显示；组件参数按内置参数表映射，未知组件按「标题 + 子节点」的常见形状降级为卡片。
- 0.2.3-alpha.4 及其他 0.3 版本未回归。
- 此前版本已通过桌面端的本地目录市场（`~/.dsh/local-plugins/cgpt-market-catalog`）安装到当前 desktop profile，宿主热加载成功（274 个插件条目，235 个激活，0 失败）；GUI 中「流式对话」标签的外观尚未截图复验。

## 开发

~~~bash
npm run build     # src/*.js + src/styles.css -> client.js
node --expose-gc test/bench.mjs 1000  # 增量投影与窗口渲染；不含真实浏览器布局
npm test          # build + test/smoke.mjs
~~~

源码顺序固定为 `00-head`（加载器与工具函数）、`10-data`（快照投影）、`20-markdown`（围栏切分）、`24-openui`（OpenUI Lang 静态子集）、`25-ui`（卡片组件）、`30-tools`、`40-messages`、`50-view`。`build.mjs` 只做拼接和 CSS 注入。

`src/50-view.js` 末尾的 `exports.__test` 是给冒烟测试用的纯函数出口，正式版应删除。

## 收录授权

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.

## 归属

原型归属、是否并入正式插件、以及最终视觉方案，均由后续评审决定。当前作为独立包放在工作区 `plugins/dsh-cgpt-stream`，不向 DSH 会话自动发送消息。
