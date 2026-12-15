<!-- deep-ptc:project-cards v1 next=R1,F5,Q1,T19 -->
# Project cards

> Maintained by Deep PTC in DeepSeek Harness: edit in a Deep PTC conversation, view 特点卡片 / Project cards.
> User-approved settings guide this project. Features and requirements are records that can be checked and corrected.

## Completed tasks / 已完成任务
<!-- card id=tasks kind=tasks rev=18 updated=2026-12-14T16:49:35.290Z -->

- **T1** [done] 按 DSH 官方插件创作要求，创建一个类似 ChatGPT 的聊天流式对话框原型：先做二次补充审核调研，再开始原型设计； — 已交付独立插件 dsh-cgpt-stream 原型；虚拟 DSH 实测逐字流式、贴底/回底、工具参数、A/B/C、深色与窄屏；未安装到 desktop profile，空态与附件未覆盖。 (12/08)
- **T2** [done] 审查当前 diff 中是否存在可删除或简化的过度设计，仅报告有代码证据且保持所需行为的建议。 — 完成当前 diff 的 Ponytail 审查；差异仅为代理配置/文档，未发现可证明的过度设计，未修改代码。 (12/08)
- **T3** [done] 提交当前工作区改动并推送到远端。 — 已提交并推送；.tools/ 已从历史移除、加入忽略规则并从工作区删除，远端 main 与本地一致。 (12/08)
- **T4** [done] 按照 DSH 官方开发要求，为本项目配置 CI/CD 文件以及推送管理要求。 — 已按 DSH 官方要求新增 CI/CD 工作流与推送规范，并添加 dsh-plugin 仓库 topic；本地测试、构建产物一致性、打包与 YAML 校验通过。 (12/08)
- **T5** [done] 提交本次 CI/CD 与推送规范改动并推送到远端。 — 已提交 7e9792b2 并推送；GitHub CI 运行成功，远端 main 与本地一致。 (12/08)
- **T6** [done] 至少一项有证据的改进落地；现有冒烟测试通过；改动在 DSH 运行时中验证，不只靠静态推断。 — 优化轮 1：删除死代码、取消重复 tarball 跟踪、修正词内下划线强调、触屏页脚常显；冒烟测试通过，并在真实 DSH 运行时与 Chrome 中验证。 (12/08)
- **T7** [done] 重复规则已合并，npm test 通过，client.js 已重建且与提交一致，样式行为不变。 — 合并 C 变体重复页脚规则、修正 README 标签顺序；npm test 通过，client.js 随提交重建，CI 运行 47999171210 成功。 (12/08)
- **T8** [done] 至少一项有证据的改进；npm test 通过；改动不改变可见行为（若改变则需在 DSH 运行时复验）。 — 复制逻辑去重为 useCopy hook、Markdown 记忆化；npm test 通过，真实 DSH+Chrome 验证复制按钮，CI 48002841194 成功。 (12/08)
- **T9** [done] 至少一项有证据的改进：用真实 React 渲染长对话快照测量流式视图的热点，若存在明显热点则优化并复测 — fmtTime 每渲染重建 Intl 格式化器（CPU 剖析 32.9% 采样），改为模块级复用；300 条消息渲染 27.8→16.0ms（−42%），生产版约 4.9ms；200 组时间戳输出逐字一致；npm test 通过，CI 48010753234 成功。 (12/08)
- **T10** [done] 在真实 DSH 运行时验证空态与 A/B/C 切换、触屏（hover:none）下消息页脚可见性，若有问题则修复 — 真实运行时复验：触屏上下文（hover:none）页脚无需 hover 即显示、C 变体页脚分隔线正常、420px 无横向溢出、错误提示可渲染；空态在宿主不可达（README 已记）。更新 README 并提交 497ee8c7，CI 48012833036 成功。 (12/08)
- **T11** [done] 补齐助手侧运行时验证（选中模型后的流式回复、代码块复制），并检查横幅中硬编码的 DSH 版本号是否可改为宿主真实版本 — 隔离 DSH 选中模型后：助手回复渲染、代码块复制（剪贴板内容一致）、推理块展开、页脚复制均验证；横幅版本改为读取宿主 __DSH_BOOT__.release.version 并在运行时显示 0.2.2-rc.5；npm test 通过，CI 48015188960 成功。 (12/08)
- **T12** [done] 在真实运行时收集浏览器控制台告警/错误（含 React 警告），覆盖 A/B/C、工具调用与推理块，若有真实问题则修复 — 真实运行时控制台只有宿主自身的 [deepseek-account] 错误，插件无 React 警告（工具调用、推理块、A/B/C 全覆盖）；冒烟测试新增 StreamView 渲染断言（空态与消息态）；npm test 通过，CI 48015782697 成功。 (12/08)
- **T13** [done] 用真实浏览器的可访问性树（AX tree）检查流式对话视图 A/B/C 的交互元素名称与角色，若有真实缺陷则修复 — AX 树检查：A/B/C 下样式切换、复制、工具按钮与对话记录区域均有角色和可访问名称，无未命名交互元素；README 记录证据，npm test 通过。 (12/08)
- **T14** [done] 继续完善 dsh-cgpt-stream 插件，主动发现真实缺陷或体验问题并修复 — 修复 3 项生命周期缺陷，补充回归断言，并在隔离 DSH 中完成真实场景与 6 项边界诊断验证。 (12/08)
- **T15** [done] 查看 /Volumes/U/CODE/聊天图标实现方式（dsh-cgpt-stream 插件仓库）的最新变更并汇报 — 只读梳理 dsh-cgpt-stream 仓库：12 条提交（最近 2026-12-08）＋工作区未提交的 dsh-ui 卡片渲染/宿主渲染器复用/性能与生命周期修复（14 文件，+1378/−746，另 3 个未跟踪新文件）；未运行测试。 (12/14)
- **T16** [done] 接入 OpenUI 静态围栏并全量复核后推送 main — 三次提交至 70cb0fef；完整审查 18 个文件，修复静默丢失和轮次用量，冒烟、打包及虚拟 DSH Chrome 快照验证通过。 (12/14)
- **T17** [done] 完成流式卡片、草稿交互和性能优化，交付 0.2.1 — 9f50e7e2 已推送 main，Node 20/24 CI 通过。完成渐进、确认回填、运行时评估及主题无障碍；千轮重建更新中位 20.8→7.0 ms。交付 0.2.1，未部署当前桌面。 (12/15)
- **T18** [done] 先把当前工作区改动提交并推送到 GitHub main，再继续性能与稳定性改造。 — 增量投影 + 视口窗口化落地，更新路径约 10 倍、未变化快照约 2900 倍；五类稳定性补齐断言；提交推送 main，CI 通过，安装包已产出。 (12/15)


## Implemented features / 已实现功能
<!-- card id=features kind=features rev=3 updated=2026-12-14T16:48:11.524Z -->

- **F1** 流式对话：正文用宿主 MarkdownText；dsh-ui 和 openui/openui-lang 静态子集共用卡片。未闭合时渐进预览完整子项、禁止回填；异常、循环、未支持和超限保留原文。图表支持键盘切换。入口 src/20-markdown.js、24-openui.js、25-ui.js；在 plugins/dsh-cgpt-stream 执行 npm test。
- **F2** 卡片支持 Choices、Select、Input、Collapse 和 Button(..., "draft")。预览并确认后通过宿主修订号校验，仅回填当前会话空闲、无附件的空草稿，不自动发送。切换会话重置表单。入口 src/25-ui.js、50-view.js；npm test 及隔离 DSH Chrome 实测。
- **F3** 流式性能：已完成的普通工具结果在快照重建后按可见字段比较，嵌套、惰性参数和运行中条目保守刷新。未变化的闭合围栏可复用。入口 src/40-messages.js、20-markdown.js；npm test 和 node test/bench.mjs 1000。
- **F4** F4 流式性能与稳定性：快照按节点身份增量投影，只重投影最后一个用户消息之后的行并复用已定稿行；长会话只挂载最近 80 行，可按 200 行分批加载更早；宿主共享 UI 模块缺失时降级为纯文本与无动作复制按钮。入口 src/10-data.js、50-view.js、00-head.js；npm test 与 node --expose-gc test/bench.mjs 1000。
- **F5** 设置面板与功能开关：流式视图顶部齿轮打开面板，切换 A/B/C 风格并开关 cards/openui/draft/windowing/copy/tools/reasoning/usage 八项功能；开关经 Host Config volatile 字段（cgpt-stream 命名空间）持久化，立即生效并在刷新/重载后保持，可用/不可写/失败均有明确提示与本地回退。入口 index.js、src/15-settings.js、src/50-view.js；npm test 与隔离 DSH Chrome 实测（开关即时生效、刷新保留、风格切换）。
