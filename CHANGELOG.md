# Changelog

## [Unreleased] — 2026-12-17

### Added

- Streaming OpenUI fences: an unclosed `` ```openui `` fence in a live assistant
  message now renders progressively through the official `@openuidev` Renderer
  with `isStreaming: true`, instead of waiting for the closing fence. The card
  header shows a generating state and hides the partial-source copy action; the
  same source re-renders as interactive once the fence closes. A fence that is
  still unclosed after the message settles keeps the safe placeholder with raw
  source and renders no partial UI. (`src/20-markdown.js`, `src/45-openui.js`,
  `test/render.mjs`)
- Main-chat OpenUI fences: register `conversation.chat.markdown.fence` HOC
  layers for the `openui` and `openui-lang` language keys so `` ```openui ``
  fences in the native Chat view render the official card instead of a code
  block; other fence languages stay untouched. (`src/45-openui.js`,
  `src/50-view.js`, `test/smoke.mjs`, `test/render.mjs`)

### Fixed

- OpenUI primary buttons were invisible in DSH dark theme: the host reset
  `.cgpt-root button { color: inherit }` outranked OpenUI's single-class button
  color rules, while the plugin left OpenUI's light-theme accent text token
  near-white on a near-white dark-theme brand background. Accent text tokens now
  map to `--dsw-alias-label-primary-inverted`, and the six button variants
  restore their text tokens (including disabled states) with higher-specificity
  rules. (`src/styles.css`, `test/render.mjs`)

### Changed

- READMEs (root and plugin) now document progressive streaming, main-chat fence
  layers, button contrast, and record the real DSH 0.3.0-rc.1 Web-host
  verification: the main chat and the streaming view both rendered an official
  `BarChart` card (two cards with no raw code block), and clicking
  `@ToAssistant` filled `/openui 查看收入明细` into the host composer without
  auto-sending.

### Verified

- `npm test` (build + smoke + jsdom render with streaming-partial assertions)
  passes; rebuilt `client.js` matches the committed artifact expectation.
- Real host: isolated `DSH_HOME` profile installed from the packed tarball,
  DSH 0.3.0-rc.1 web server, Chrome; synthetic session log with an
  `openui_generate` tool result and an OpenUI fence.

### Risk / rollback

- Streaming partial OpenUI programs depend on the official streaming parser;
  render failures stay isolated by `OpenUIErrorBoundary`, and settled incomplete
  fences fall back to the previous placeholder. Roll back by reverting this
  change and rebuilding `client.js`.
