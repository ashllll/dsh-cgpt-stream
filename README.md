# dsh-cgpt-stream

一个 DeepSeek Harness 会话视图插件：把当前会话渲染成 ChatGPT 风格的流式转录，并提供三种可切换的视觉方案。

- 注册「流式对话」`conversation.view` 标签页，复用宿主原生输入区与会话历史。
- 支持宿主 Markdown、`dsh-ui` 卡片、`openui` 静态子集、草稿确认回填、长会话窗口化与消息复制。
- 顶部齿轮设置面板可即时开关各项功能并切换 A/B/C 风格，设置通过宿主 Host Config 持久化。

插件源码与完整说明：`plugins/dsh-cgpt-stream/README.md`。

## 安装

从源码构建并打包后安装：

```bash
cd plugins/dsh-cgpt-stream
npm test          # 构建 client.js 并跑冒烟断言
npm pack          # 生成 dsh-cgpt-stream-0.3.0.tgz
dsh plugin --profile web add ./dsh-cgpt-stream-0.3.0.tgz
```

`--profile web` 适用于官方网页版（`dsh web`）；官方桌面版的 `desktop` profile 由应用独占管理，请在应用插件市场或插件管理器中安装同一 tarball。

## License

MIT

This project authorizes [DSH Plugin](https://dsh-plugin.org/) to list this repository and display its plugin information.
