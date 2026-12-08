<!-- deep-ptc:project-cards v1 next=R1,F1,Q1,T12 -->
# Project cards

> Maintained by Deep PTC in DeepSeek Harness: edit in a Deep PTC conversation, view 特点卡片 / Project cards.
> User-approved settings guide this project. Features and requirements are records that can be checked and corrected.

## Completed tasks / 已完成任务
<!-- card id=tasks kind=tasks rev=11 updated=2026-12-08T07:58:37.519Z -->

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
