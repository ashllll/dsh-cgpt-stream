window.__ModuleLoader__.load({
  id: 'dsh-cgpt-stream',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const e = React.createElement
    const CSS = "/* dsh-cgpt-stream — prototype transcript view. All rules are namespaced. */\n\n.cgpt-root {\n  --cgpt-accent: #10a37f;\n  --cgpt-max: 748px;\n  --cgpt-fg: var(--dsw-alias-label-primary, #1f2328);\n  --cgpt-fg-2: var(--dsw-alias-label-secondary, #5c6470);\n  --cgpt-fg-3: var(--dsw-alias-label-tertiary, #8b929c);\n  --cgpt-surface: var(--dsw-alias-bg-layer-1, #ffffff);\n  --cgpt-surface-2: var(--dsw-alias-bg-layer-2, #f7f8fa);\n  --cgpt-surface-3: var(--dsw-alias-bg-layer-3, #eef0f3);\n  --cgpt-border: var(--dsw-alias-border-l2, rgba(16, 24, 40, 0.12));\n  --cgpt-border-strong: var(--dsw-alias-border-l3, rgba(16, 24, 40, 0.2));\n  --cgpt-code-bg: var(--dsw-alias-markdown-code-block, #f6f8fa);\n  --cgpt-bubble: var(--dsw-specific-bubble, #f1f3f5);\n  --cgpt-link: var(--dsw-alias-link, #0b6bcb);\n  --cgpt-danger: #d1242f;\n  --cgpt-done: var(--dsw-alias-state-done-primary, #1a7f37);\n  --cgpt-font: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", sans-serif);\n  --cgpt-mono: var(--ds-font-family-code, var(--dsh-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace));\n  display: flex;\n  flex: 0 0 auto;\n  flex-direction: column;\n  width: 100%;\n  box-sizing: border-box;\n  padding: 0 24px 40px;\n  color: var(--cgpt-fg);\n  font-family: var(--cgpt-font);\n  font-size: 15px;\n  line-height: 1.6;\n  text-align: left;\n}\n\nbody[data-ds-dark-theme] .cgpt-root {\n  --cgpt-accent: #19c37d;\n  --cgpt-danger: #ff7b72;\n  --cgpt-done: #56d364;\n}\n\n.cgpt-v-B {\n  --cgpt-accent: #1a7f37;\n  --cgpt-max: 900px;\n  font-family: var(--cgpt-mono);\n  font-size: 13.5px;\n}\n\nbody[data-ds-dark-theme] .cgpt-v-B {\n  --cgpt-accent: #56d364;\n}\n\n.cgpt-v-C {\n  --cgpt-accent: var(--dsw-alias-brand-primary, #4f6bed);\n  --cgpt-max: 820px;\n}\n\n.cgpt-root *,\n.cgpt-root *::before,\n.cgpt-root *::after {\n  box-sizing: border-box;\n}\n\n.cgpt-root button {\n  font: inherit;\n  color: inherit;\n}\n\n.cgpt-root :focus-visible {\n  outline: 2px solid var(--cgpt-accent);\n  outline-offset: 2px;\n}\n\n/* Prototype banner ------------------------------------------------------- */\n\n.cgpt-proto {\n  position: sticky;\n  top: 0;\n  z-index: 30;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  max-width: var(--cgpt-max);\n  margin: 0 auto;\n  padding: 10px 2px;\n  background: var(--dsw-alias-bg-base, #ffffff);\n  background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 90%, transparent);\n  border-bottom: 1px solid var(--cgpt-border);\n  backdrop-filter: blur(10px);\n  font-size: 12px;\n  line-height: 1.2;\n  font-family: var(--cgpt-font);\n}\n\n.cgpt-proto-brand {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  color: var(--cgpt-fg-2);\n}\n\n.cgpt-proto-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--cgpt-accent);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--cgpt-accent) 18%, transparent);\n  flex: none;\n}\n\n.cgpt-proto-name {\n  font-family: var(--cgpt-mono);\n  font-size: 11.5px;\n  color: var(--cgpt-fg);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.cgpt-proto-badge {\n  flex: none;\n  padding: 1px 6px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 999px;\n  color: var(--cgpt-fg-3);\n  font-size: 10px;\n  letter-spacing: 0.04em;\n}\n\n.cgpt-proto-switch {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n  margin-left: auto;\n  padding: 2px;\n  background: var(--cgpt-surface-2);\n  border: 1px solid var(--cgpt-border);\n  border-radius: 9px;\n}\n\n.cgpt-proto-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 4px 9px;\n  border: 0;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--cgpt-fg-3);\n  cursor: pointer;\n  white-space: nowrap;\n  font-family: var(--cgpt-font);\n  font-size: 11.5px;\n}\n\n.cgpt-proto-btn b {\n  font-family: var(--cgpt-mono);\n  font-weight: 600;\n  font-size: 10.5px;\n  opacity: 0.8;\n}\n\n.cgpt-proto-btn:hover {\n  color: var(--cgpt-fg);\n  background: var(--dsw-alias-interactive-bg-hover, rgba(16, 24, 40, 0.06));\n}\n\n.cgpt-proto-btn.is-active {\n  color: var(--cgpt-fg);\n  background: var(--cgpt-surface);\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.12);\n}\n\n.cgpt-proto-btn.is-active b {\n  color: var(--cgpt-accent);\n  opacity: 1;\n}\n\n.cgpt-proto-meta {\n  flex: none;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n  white-space: nowrap;\n}\n\n\n/* Settings gear and panel ------------------------------------------------ */\n\n.cgpt-proto-gear {\n  flex: none;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 8px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-2);\n  cursor: pointer;\n  font-size: 14px;\n  line-height: 1;\n}\n.cgpt-proto-gear:hover {\n  color: var(--cgpt-fg);\n  background: var(--cgpt-surface-3);\n}\n.cgpt-proto-gear.is-active {\n  color: var(--cgpt-accent);\n  border-color: var(--cgpt-accent);\n  background: var(--cgpt-surface);\n}\n.cgpt-settings {\n  position: absolute;\n  top: calc(100% + 8px);\n  right: 0;\n  z-index: 40;\n  width: min(320px, calc(100vw - 28px));\n  max-height: min(70vh, 560px);\n  overflow: auto;\n  padding: 14px;\n  border: 1px solid var(--cgpt-border-strong);\n  border-radius: 12px;\n  background: var(--cgpt-surface);\n  color: var(--cgpt-fg);\n  box-shadow: 0 12px 32px rgba(16, 24, 40, 0.16);\n  backdrop-filter: none;\n  text-align: left;\n}\nbody[data-ds-dark-theme] .cgpt-settings {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);\n}\n.cgpt-settings-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin-bottom: 10px;\n  font-size: 13px;\n}\n.cgpt-settings-close {\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--cgpt-fg-3);\n  cursor: pointer;\n  font-size: 16px;\n  line-height: 1;\n}\n.cgpt-settings-close:hover {\n  color: var(--cgpt-fg);\n  background: var(--cgpt-surface-2);\n}\n.cgpt-settings-label {\n  margin: 10px 0 6px;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10px;\n  letter-spacing: 0.08em;\n}\n.cgpt-settings-styles {\n  display: flex;\n  gap: 4px;\n}\n.cgpt-settings-style {\n  flex: 1;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 4px;\n  padding: 5px 6px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 7px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-2);\n  cursor: pointer;\n  font-size: 11px;\n  white-space: nowrap;\n}\n.cgpt-settings-style b {\n  font-family: var(--cgpt-mono);\n  font-size: 10px;\n}\n.cgpt-settings-style.is-active {\n  border-color: var(--cgpt-accent);\n  color: var(--cgpt-fg);\n  background: var(--cgpt-surface);\n}\n.cgpt-settings-style.is-active b {\n  color: var(--cgpt-accent);\n}\n.cgpt-settings-list {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.cgpt-settings-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 6px 2px;\n  cursor: pointer;\n}\n.cgpt-settings-text {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  min-width: 0;\n}\n.cgpt-settings-name {\n  font-size: 12.5px;\n  color: var(--cgpt-fg);\n}\n.cgpt-settings-hint {\n  font-size: 10.5px;\n  color: var(--cgpt-fg-3);\n  line-height: 1.35;\n}\n.cgpt-settings-toggle {\n  flex: none;\n  width: 32px;\n  height: 18px;\n  margin: 0;\n  accent-color: var(--cgpt-accent);\n  cursor: pointer;\n}\n.cgpt-settings-toggle:disabled {\n  opacity: 0.5;\n  cursor: default;\n}\n.cgpt-settings-error {\n  margin-top: 8px;\n  padding: 6px 8px;\n  border-radius: 6px;\n  background: color-mix(in srgb, var(--cgpt-danger) 12%, transparent);\n  color: var(--cgpt-danger);\n  font-size: 11px;\n  line-height: 1.4;\n  word-break: break-word;\n}\n.cgpt-settings-note {\n  margin-top: 10px;\n  padding-top: 8px;\n  border-top: 1px solid var(--cgpt-border);\n  color: var(--cgpt-fg-3);\n  font-size: 10.5px;\n  line-height: 1.45;\n}\n\n/* Stage and thread ------------------------------------------------------- */\n\n.cgpt-stage {\n  width: 100%;\n  max-width: var(--cgpt-max);\n  margin: 0 auto;\n  padding-top: 24px;\n}\n\n.cgpt-thread {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n}\n\n.cgpt-more {\n  display: flex;\n  justify-content: center;\n  margin: 0 0 22px;\n}\n\n.cgpt-more-btn {\n  padding: 6px 14px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 999px;\n  background: transparent;\n  color: var(--cgpt-fg-2);\n  font-family: var(--cgpt-font);\n  font-size: 12px;\n  cursor: pointer;\n}\n\n.cgpt-more-btn:hover,\n.cgpt-more-btn:focus-visible {\n  border-color: var(--cgpt-accent);\n  color: var(--cgpt-fg);\n  outline: none;\n}\n\n.cgpt-msg {\n  position: relative;\n  margin: 0 0 30px;\n}\n\n.cgpt-msg-main {\n  min-width: 0;\n}\n\n.cgpt-msg-foot {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-height: 20px;\n  margin-top: 6px;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-font);\n  font-size: 11.5px;\n  line-height: 1.3;\n}\n\n.cgpt-msg-time {\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-msg-turn {\n  margin-left: auto;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n}\n\n.cgpt-live-label {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  color: var(--cgpt-accent);\n}\n\n.cgpt-live-label i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--cgpt-accent);\n  animation: cgpt-pulse 1.2s ease-in-out infinite;\n}\n\n.cgpt-copy {\n  padding: 2px 6px;\n  border: 1px solid transparent;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--cgpt-fg-3);\n  cursor: pointer;\n  font-family: var(--cgpt-font);\n  font-size: 11.5px;\n  line-height: 1.4;\n}\n\n.cgpt-copy:hover {\n  color: var(--cgpt-fg);\n  border-color: var(--cgpt-border);\n  background: var(--cgpt-surface);\n}\n\n.cgpt-copy:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n\n/* User rows -------------------------------------------------------------- */\n\n.cgpt-msg-user {\n  display: flex;\n  justify-content: flex-end;\n}\n\n.cgpt-msg-user .cgpt-msg-main {\n  max-width: 86%;\n}\n\n.cgpt-user-bubble {\n  padding: 10px 16px;\n  border-radius: 20px;\n  background: var(--cgpt-bubble);\n  color: var(--cgpt-fg);\n}\n\n.cgpt-user-text {\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  font-size: 15px;\n  line-height: 1.65;\n}\n\n.cgpt-msg-user .cgpt-msg-foot {\n  justify-content: flex-end;\n  padding-right: 4px;\n  opacity: 0;\n  transition: opacity 120ms ease;\n}\n\n.cgpt-msg-user:hover .cgpt-msg-foot,\n.cgpt-msg-user:focus-within .cgpt-msg-foot {\n  opacity: 1;\n}\n\n.cgpt-steering-tag {\n  display: inline-block;\n  margin-bottom: 4px;\n  padding: 0 6px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 5px;\n  color: var(--cgpt-fg-3);\n  font-size: 10.5px;\n  line-height: 1.6;\n}\n\n.cgpt-attach {\n  margin-top: 6px;\n  color: var(--cgpt-fg-3);\n  font-size: 11.5px;\n}\n\n/* Assistant rows --------------------------------------------------------- */\n\n.cgpt-msg-assistant .cgpt-msg-main {\n  width: 100%;\n}\n\n.cgpt-msg-body {\n  min-width: 0;\n}\n\n.cgpt-msg-assistant .cgpt-msg-foot {\n  opacity: 0;\n  transition: opacity 120ms ease;\n}\n\n.cgpt-msg-assistant:hover .cgpt-msg-foot,\n.cgpt-msg-assistant:focus-within .cgpt-msg-foot {\n  opacity: 1;\n}\n\n.cgpt-msg-foot .cgpt-usage {\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n  color: var(--cgpt-fg-3);\n}\n\n.cgpt-interrupted {\n  margin-top: 8px;\n  color: var(--cgpt-fg-3);\n  font-size: 12px;\n  font-style: italic;\n}\n\n/* Prose / markdown ------------------------------------------------------- */\n\n.cgpt-prose {\n  font-size: 15.5px;\n  line-height: 1.75;\n  overflow-wrap: anywhere;\n}\n\n.cgpt-md > *:first-child {\n  margin-top: 0;\n}\n\n.cgpt-md > *:last-child {\n  margin-bottom: 0;\n}\n\n.cgpt-md strong {\n  font-weight: 650;\n}\n\n.cgpt-md a {\n  color: var(--cgpt-link);\n  text-decoration: underline;\n  text-underline-offset: 2px;\n}\n\n.cgpt-md del {\n  color: var(--cgpt-fg-3);\n}\n\n/* Reasoning -------------------------------------------------------------- */\n\n.cgpt-reason {\n  margin: 0 0 12px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 10px;\n  background: color-mix(in srgb, var(--cgpt-surface-2) 62%, transparent);\n  overflow: hidden;\n}\n\n.cgpt-reason-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  padding: 7px 10px;\n  border: 0;\n  background: transparent;\n  color: var(--cgpt-fg-2);\n  font-size: 12px;\n  text-align: left;\n  cursor: pointer;\n}\n\n.cgpt-reason-head:hover {\n  color: var(--cgpt-fg);\n}\n\n.cgpt-reason-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: var(--cgpt-fg-3);\n  flex: none;\n}\n\n.cgpt-reason-dot.is-live {\n  background: var(--cgpt-accent);\n  animation: cgpt-pulse 1.2s ease-in-out infinite;\n}\n\n.cgpt-reason-count {\n  margin-left: auto;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n}\n\n.cgpt-reason-chevron {\n  color: var(--cgpt-fg-3);\n  transition: transform 120ms ease;\n}\n\n.cgpt-reason-chevron.is-open {\n  transform: rotate(90deg);\n}\n\n.cgpt-reason-body {\n  padding: 2px 12px 10px 24px;\n  border-top: 1px solid var(--cgpt-border);\n  color: var(--cgpt-fg-2);\n  font-size: 13px;\n  line-height: 1.65;\n}\n\n/* Tool calls ------------------------------------------------------------- */\n\n.cgpt-tool {\n  margin: 10px 0;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 10px;\n  background: var(--cgpt-surface);\n  overflow: hidden;\n}\n\n.cgpt-tool-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  width: 100%;\n  min-height: 34px;\n  padding: 6px 10px;\n  border: 0;\n  background: transparent;\n  color: var(--cgpt-fg-2);\n  font-family: var(--cgpt-font);\n  font-size: 12px;\n  text-align: left;\n  cursor: pointer;\n}\n\n.cgpt-tool-head:hover {\n  background: color-mix(in srgb, var(--cgpt-surface-2) 60%, transparent);\n}\n\n.cgpt-tool-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--cgpt-fg-3);\n  flex: none;\n}\n\n.cgpt-tool-running .cgpt-tool-dot,\n.cgpt-tool-preparing .cgpt-tool-dot {\n  background: var(--cgpt-accent);\n  animation: cgpt-pulse 1.2s ease-in-out infinite;\n}\n\n.cgpt-tool-done .cgpt-tool-dot {\n  background: var(--cgpt-done);\n}\n\n.cgpt-tool-error .cgpt-tool-dot {\n  background: var(--cgpt-danger);\n}\n\n.cgpt-tool-name {\n  flex: none;\n  color: var(--cgpt-fg);\n  font-family: var(--cgpt-mono);\n  font-size: 11.5px;\n  font-weight: 600;\n}\n\n.cgpt-tool-arg {\n  min-width: 0;\n  overflow: hidden;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 11px;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.cgpt-tool-state {\n  flex: none;\n  margin-left: auto;\n  color: var(--cgpt-fg-3);\n  font-size: 10.5px;\n}\n\n.cgpt-tool-error .cgpt-tool-state {\n  color: var(--cgpt-danger);\n}\n\n.cgpt-tool-time {\n  flex: none;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10px;\n}\n\n.cgpt-tool-chevron {\n  flex: none;\n  color: var(--cgpt-fg-3);\n  transition: transform 120ms ease;\n}\n\n.cgpt-tool-chevron.is-open {\n  transform: rotate(90deg);\n}\n\n.cgpt-tool-body {\n  padding: 8px 10px 10px;\n  border-top: 1px solid var(--cgpt-border);\n}\n\n.cgpt-tool-section + .cgpt-tool-section {\n  margin-top: 8px;\n}\n\n.cgpt-tool-label-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.cgpt-tool-label {\n  margin-bottom: 3px;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-font);\n  font-size: 10.5px;\n  letter-spacing: 0.04em;\n  text-transform: uppercase;\n}\n\n.cgpt-link-btn {\n  padding: 0;\n  border: 0;\n  background: transparent;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-font);\n  font-size: 10.5px;\n  cursor: pointer;\n}\n\n.cgpt-link-btn:hover {\n  color: var(--cgpt-fg);\n}\n\n.cgpt-tool-pre {\n  max-height: 280px;\n  margin: 0;\n  padding: 8px 10px;\n  overflow: auto;\n  border-radius: 7px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-2);\n  font-family: var(--cgpt-mono);\n  font-size: 11.5px;\n  line-height: 1.55;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n\n.cgpt-tool-pre-error {\n  color: var(--cgpt-danger);\n  background: color-mix(in srgb, var(--cgpt-danger) 7%, var(--cgpt-surface));\n}\n\n.cgpt-tool-subs {\n  margin-top: 8px;\n  padding-left: 10px;\n  border-left: 1px solid var(--cgpt-border);\n}\n\n.cgpt-tool-nested {\n  margin: 6px 0;\n  background: var(--cgpt-surface-2);\n}\n\n/* Thinking and cursor ---------------------------------------------------- */\n\n.cgpt-thinking {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  padding: 6px 0;\n  color: var(--cgpt-fg-3);\n  font-size: 13px;\n}\n\n.cgpt-thinking-dots {\n  display: inline-flex;\n  gap: 3px;\n}\n\n.cgpt-thinking-dots i {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: var(--cgpt-accent);\n  animation: cgpt-bounce 1.1s ease-in-out infinite;\n}\n\n.cgpt-thinking-dots i:nth-child(2) { animation-delay: 0.15s; }\n.cgpt-thinking-dots i:nth-child(3) { animation-delay: 0.3s; }\n\n.cgpt-cursor {\n  display: inline-block;\n  width: 7px;\n  height: 1.05em;\n  margin-left: 3px;\n  border-radius: 1px;\n  background: var(--cgpt-accent);\n  vertical-align: -0.16em;\n  animation: cgpt-blink 1s step-end infinite;\n}\n\n/* System rows ------------------------------------------------------------ */\n\n.cgpt-system {\n  margin: 0 auto 24px;\n  padding: 7px 12px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 8px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-3);\n  font-size: 12px;\n  text-align: center;\n}\n\n.cgpt-system-error {\n  width: 100%;\n  padding: 12px 14px;\n  border-color: color-mix(in srgb, var(--cgpt-danger) 40%, var(--cgpt-border));\n  background: color-mix(in srgb, var(--cgpt-danger) 6%, var(--cgpt-surface));\n  color: var(--cgpt-fg);\n  text-align: left;\n}\n\n.cgpt-system-title {\n  margin-bottom: 3px;\n  color: var(--cgpt-danger);\n  font-weight: 600;\n}\n\n.cgpt-system-text {\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n\n.cgpt-system-code {\n  margin-top: 4px;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n}\n\n.cgpt-system-compaction {\n  display: block;\n  text-align: left;\n  cursor: pointer;\n}\n\n.cgpt-system-summary {\n  max-height: 260px;\n  margin: 8px 0 0;\n  overflow: auto;\n  font-family: var(--cgpt-mono);\n  font-size: 11.5px;\n  white-space: pre-wrap;\n}\n\n/* Empty states ----------------------------------------------------------- */\n\n.cgpt-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  min-height: 46vh;\n  padding: 32px 12px;\n  text-align: center;\n}\n\n.cgpt-empty-mark {\n  display: grid;\n  place-items: center;\n  width: 46px;\n  height: 46px;\n  margin-bottom: 18px;\n  border-radius: 50%;\n  background: var(--cgpt-fg);\n  color: var(--dsw-alias-bg-base, #ffffff);\n  font-size: 15px;\n  font-weight: 650;\n  letter-spacing: 0.02em;\n}\n\n.cgpt-empty-title {\n  margin: 0 0 8px;\n  color: var(--cgpt-fg);\n  font-size: 26px;\n  font-weight: 500;\n  letter-spacing: -0.02em;\n}\n\n.cgpt-empty-text {\n  max-width: 420px;\n  margin: 0;\n  color: var(--cgpt-fg-3);\n  font-size: 13.5px;\n  line-height: 1.65;\n}\n\n.cgpt-empty-B {\n  align-items: flex-start;\n  justify-content: flex-start;\n  padding-top: 8vh;\n  color: var(--cgpt-fg-2);\n  text-align: left;\n  font-family: var(--cgpt-mono);\n  font-size: 13px;\n  gap: 6px;\n}\n\n.cgpt-empty-line {\n  line-height: 1.7;\n}\n\n.cgpt-empty-prompt {\n  color: var(--cgpt-accent);\n}\n\n.cgpt-empty-dim {\n  color: var(--cgpt-fg-3);\n}\n\n.cgpt-empty-C {\n  align-items: stretch;\n  justify-content: flex-start;\n  padding-top: 5vh;\n  text-align: left;\n}\n\n.cgpt-empty-card {\n  width: 100%;\n  padding: 28px 30px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 16px;\n  background: var(--cgpt-surface);\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);\n}\n\n.cgpt-empty-kicker {\n  margin-bottom: 12px;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n  letter-spacing: 0.12em;\n}\n\n.cgpt-empty-C .cgpt-empty-title {\n  font-size: 24px;\n}\n\n.cgpt-empty-C .cgpt-empty-text {\n  max-width: 520px;\n}\n\n.cgpt-empty-tags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  margin-top: 18px;\n}\n\n/* Chips ------------------------------------------------------------------ */\n\n.cgpt-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 1px 7px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 999px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-2);\n  font-family: var(--cgpt-font);\n  font-size: 10.5px;\n  line-height: 1.6;\n  white-space: nowrap;\n}\n\n.cgpt-chip.is-live {\n  color: var(--cgpt-accent);\n  border-color: color-mix(in srgb, var(--cgpt-accent) 34%, var(--cgpt-border));\n}\n\n.cgpt-chip.is-warn {\n  color: var(--cgpt-danger);\n}\n\n/* Variant B: terminal ---------------------------------------------------- */\n\n.cgpt-v-B .cgpt-stage {\n  padding-top: 18px;\n}\n\n.cgpt-v-B .cgpt-thread {\n  position: relative;\n  padding-left: 22px;\n}\n\n.cgpt-v-B .cgpt-thread::before {\n  content: \"\";\n  position: absolute;\n  top: 4px;\n  bottom: 0;\n  left: 4px;\n  width: 1px;\n  background: var(--cgpt-border);\n}\n\n.cgpt-v-B .cgpt-msg {\n  margin-bottom: 20px;\n}\n\n.cgpt-v-B .cgpt-msg-user {\n  justify-content: flex-start;\n}\n\n.cgpt-v-B .cgpt-msg-user .cgpt-msg-main {\n  max-width: 100%;\n}\n\n.cgpt-v-B .cgpt-user-bubble {\n  padding: 0;\n  border-radius: 0;\n  background: transparent;\n}\n\n.cgpt-v-B .cgpt-user-text {\n  color: var(--cgpt-fg);\n  font-family: var(--cgpt-mono);\n  font-size: 13.5px;\n}\n\n.cgpt-v-B .cgpt-user-text::before {\n  content: \"› \";\n  color: var(--cgpt-accent);\n}\n\n.cgpt-v-B .cgpt-msg::before {\n  content: \"\";\n  position: absolute;\n  top: 8px;\n  left: -22px;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--cgpt-fg-3);\n}\n\n.cgpt-v-B .cgpt-msg-user::before {\n  background: var(--cgpt-surface);\n  border: 1px solid var(--cgpt-border-strong);\n}\n\n.cgpt-v-B .cgpt-msg-assistant::before {\n  background: var(--cgpt-accent);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--cgpt-accent) 14%, transparent);\n}\n\n.cgpt-v-B .cgpt-prose {\n  font-family: var(--cgpt-mono);\n  font-size: 13.5px;\n  line-height: 1.7;\n}\n\n.cgpt-v-B .cgpt-terminal-prefix {\n  position: absolute;\n  left: -22px;\n  top: 26px;\n  color: var(--cgpt-accent);\n  font-family: var(--cgpt-mono);\n  font-size: 13px;\n}\n\n.cgpt-v-B .cgpt-msg-assistant > .cgpt-msg-main {\n  padding-top: 2px;\n}\n\n.cgpt-v-B .cgpt-msg-foot {\n  opacity: 1;\n  font-family: var(--cgpt-mono);\n  font-size: 10.5px;\n}\n\n.cgpt-v-B .cgpt-copy,\n.cgpt-v-B .cgpt-proto,\n.cgpt-v-B .cgpt-reason,\n.cgpt-v-B .cgpt-tool-head,\n.cgpt-v-B .cgpt-system {\n  font-family: var(--cgpt-mono);\n}\n\n.cgpt-v-B .cgpt-tool {\n  border-radius: 0;\n  border-width: 1px;\n  border-color: var(--cgpt-border);\n  background: transparent;\n}\n\n.cgpt-v-B .cgpt-tool-head:hover {\n  background: var(--cgpt-surface-2);\n}\n\n.cgpt-v-B .cgpt-tool-pre {\n  border-radius: 0;\n}\n\n.cgpt-v-B .cgpt-reason {\n  border-radius: 0;\n  background: transparent;\n}\n\n.cgpt-v-B .cgpt-empty {\n  font-family: var(--cgpt-mono);\n}\n\n.cgpt-v-B .cgpt-empty-title {\n  font-family: var(--cgpt-mono);\n}\n\n/* Variant C: workspace cards -------------------------------------------- */\n\n.cgpt-v-C .cgpt-stage {\n  padding-top: 20px;\n}\n\n.cgpt-v-C .cgpt-msg {\n  display: flex;\n  gap: 12px;\n  padding: 16px 18px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 14px;\n  background: var(--cgpt-surface);\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);\n}\n\n.cgpt-v-C .cgpt-msg-user {\n  background: var(--cgpt-surface-2);\n}\n\n.cgpt-v-C .cgpt-msg + .cgpt-msg {\n  margin-top: -14px;\n}\n\n.cgpt-v-C .cgpt-msg-user .cgpt-msg-main {\n  max-width: 100%;\n}\n\n.cgpt-v-C .cgpt-user-bubble {\n  padding: 0;\n  border-radius: 0;\n  background: transparent;\n}\n\n.cgpt-v-C .cgpt-user-text {\n  font-size: 14.5px;\n}\n\n.cgpt-v-C .cgpt-avatar {\n  display: grid;\n  place-items: center;\n  flex: none;\n  width: 28px;\n  height: 28px;\n  margin-top: 2px;\n  border-radius: 8px;\n  background: var(--cgpt-surface-3);\n  color: var(--cgpt-fg-2);\n  font-size: 10.5px;\n  font-weight: 650;\n  letter-spacing: 0.02em;\n}\n\n.cgpt-v-C .cgpt-avatar-user {\n  background: var(--cgpt-fg);\n  color: var(--dsw-alias-bg-base, #ffffff);\n}\n\n.cgpt-v-C .cgpt-msg-head {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  margin-bottom: 7px;\n  color: var(--cgpt-fg-3);\n  font-size: 11.5px;\n}\n\n.cgpt-v-C .cgpt-msg-author {\n  color: var(--cgpt-fg);\n  font-weight: 600;\n}\n\n.cgpt-v-C .cgpt-msg-foot {\n  padding-top: 8px;\n  border-top: 1px solid var(--cgpt-border);\n  opacity: 1;\n}\n\n.cgpt-v-C .cgpt-msg-user .cgpt-msg-foot {\n  justify-content: flex-start;\n  padding-left: 0;\n  border-top: 1px solid var(--cgpt-border);\n  opacity: 1;\n}\n\n.cgpt-v-C .cgpt-prose {\n  font-size: 14.5px;\n  line-height: 1.7;\n}\n\n.cgpt-v-C .cgpt-tool {\n  border-radius: 8px;\n  background: var(--cgpt-surface-2);\n}\n\n.cgpt-v-C .cgpt-reason {\n  background: var(--cgpt-surface-2);\n}\n\n/* Jump button ------------------------------------------------------------ */\n\n.cgpt-jump {\n  position: sticky;\n  bottom: 12px;\n  z-index: 20;\n  display: flex;\n  justify-content: center;\n  margin-top: -38px;\n  pointer-events: none;\n}\n\n.cgpt-jump-btn {\n  padding: 6px 13px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 999px;\n  background: var(--cgpt-surface);\n  color: var(--cgpt-fg-2);\n  font-family: var(--cgpt-font);\n  font-size: 11.5px;\n  cursor: pointer;\n  box-shadow: 0 2px 8px rgba(16, 24, 40, 0.12);\n  pointer-events: auto;\n}\n\n.cgpt-jump-btn:hover {\n  color: var(--cgpt-fg);\n  border-color: var(--cgpt-border-strong);\n}\n\n/* Crash card ------------------------------------------------------------- */\n\n.cgpt-crash {\n  width: min(720px, 100%);\n  margin: 24px auto;\n  padding: 16px;\n  border: 1px solid color-mix(in srgb, var(--cgpt-danger) 40%, var(--cgpt-border));\n  border-radius: 12px;\n  background: var(--cgpt-surface);\n  color: var(--cgpt-fg);\n  font-family: var(--cgpt-font);\n}\n\n.cgpt-crash-title {\n  margin-bottom: 8px;\n  color: var(--cgpt-danger);\n  font-weight: 600;\n}\n\n.cgpt-crash-text {\n  max-height: 220px;\n  margin: 0 0 10px;\n  overflow: auto;\n  font-family: var(--cgpt-mono);\n  font-size: 11.5px;\n  white-space: pre-wrap;\n}\n\n.cgpt-crash-btn {\n  padding: 5px 12px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 7px;\n  background: var(--cgpt-surface-2);\n  cursor: pointer;\n}\n\n/* Motion ----------------------------------------------------------------- */\n\n@keyframes cgpt-pulse {\n  0%, 100% { opacity: 1; }\n  50% { opacity: 0.35; }\n}\n\n@keyframes cgpt-bounce {\n  0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }\n  40% { transform: translateY(-3px); opacity: 1; }\n}\n\n@keyframes cgpt-blink {\n  0%, 100% { opacity: 1; }\n  50% { opacity: 0; }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .cgpt-cursor,\n  .cgpt-thinking-dots i,\n  .cgpt-live-label i,\n  .cgpt-tool-dot,\n  .cgpt-reason-dot {\n    animation: none;\n  }\n  .cgpt-cursor {\n    opacity: 0.7;\n  }\n}\n\n/* Touch screens cannot hover: keep message actions reachable. */\n@media (hover: none) {\n  .cgpt-msg-user .cgpt-msg-foot,\n  .cgpt-msg-assistant .cgpt-msg-foot {\n    opacity: 1;\n  }\n}\n\n/* Small screens ---------------------------------------------------------- */\n\n@media (max-width: 720px) {\n  .cgpt-root {\n    padding: 0 14px 32px;\n  }\n  .cgpt-proto {\n    gap: 8px;\n  }\n  .cgpt-proto-name,\n  .cgpt-proto-meta,\n  .cgpt-proto-badge {\n    display: none;\n  }\n  .cgpt-proto-switch {\n    margin-left: 0;\n  }\n  .cgpt-proto-btn span {\n    display: none;\n  }\n  .cgpt-proto-btn b {\n    font-size: 11px;\n  }\n  .cgpt-msg-user .cgpt-msg-main {\n    max-width: 94%;\n  }\n  .cgpt-empty-title {\n    font-size: 23px;\n  }\n  .cgpt-v-C .cgpt-msg {\n    padding: 13px 14px;\n  }\n}\n\n/* Generated UI -----------------------------------------------------------\n   ```dsh-ui blocks are content-driven: the same rules serve one hero number,\n   a wrapped row of stats, or a wide table. Everything sizes from the column\n   width, so no per-answer styling is needed. Extra tones live on --cgpt-ui-*. */\n\n.cgpt-ui {\n  --cgpt-ui-1: var(--cgpt-accent);\n  --cgpt-ui-2: #4f8dfd;\n  --cgpt-ui-3: #c08a2e;\n  --cgpt-ui-4: #8b5cf6;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  margin: 12px 0;\n  min-width: 0;\n}\n\n.cgpt-ui,\n.cgpt-ui * {\n  overflow-wrap: anywhere;\n}\n\n/* Card controls share the host palette; grids can also be narrow in a side panel. */\n.cgpt-ui-field,\n.cgpt-ui-action {\n  min-width: 0;\n  max-width: 100%;\n  min-height: 36px;\n  padding: 6px 10px;\n  border: 1px solid var(--cgpt-border-strong);\n  border-radius: 8px;\n  color: var(--cgpt-fg);\n  background: var(--cgpt-surface-2);\n  font: inherit;\n}\n\n.cgpt-ui-field {\n  display: block;\n  margin-top: 4px;\n  width: 100%;\n}\n\n.cgpt-ui-action {\n  align-self: flex-start;\n  white-space: normal;\n  cursor: pointer;\n}\n\n.cgpt-ui-action:hover,\n.cgpt-ui-review { border-color: var(--cgpt-accent); }\n.cgpt-ui-review pre { white-space: pre-wrap; max-height: 12em; overflow: auto; }\n.cgpt-ui-review button + button { margin-inline-start: 8px; }\n.cgpt-ui [role=\"status\"]:empty { display: none; }\n.cgpt-ui-collapse summary { cursor: pointer; }\n.cgpt-ui-collapse[open] > * + * { margin-top: 8px; }\n\n.cgpt-ui-choices {\n  min-width: 0;\n  margin: 0;\n  padding: 0;\n  border: 0;\n  accent-color: var(--cgpt-accent);\n}\n\n.cgpt-ui-choices label {\n  display: inline-flex;\n  align-items: center;\n  min-height: 36px;\n  max-width: 100%;\n  gap: 4px;\n  margin-inline-end: 12px;\n  cursor: pointer;\n}\n\n.cgpt-root .cgpt-ui-tab { min-height: 32px; color: var(--cgpt-fg-2); }\n.cgpt-root .cgpt-ui-tab.is-active { color: var(--cgpt-fg); }\n\n.cgpt-ui-card {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  min-width: 0;\n  padding: 12px 14px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 12px;\n  background: var(--cgpt-surface);\n}\n\n.cgpt-ui-card-title {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--cgpt-fg-3);\n}\n\n.cgpt-ui-text {\n  font-size: 13.5px;\n  line-height: 1.65;\n}\n\n.cgpt-ui-note {\n  margin-top: 4px;\n  color: var(--cgpt-fg-3);\n  font-family: var(--cgpt-mono);\n  font-size: 12px;\n}\n\n.cgpt-ui-pending {\n  margin: 12px 0;\n  padding: 10px 12px;\n  border: 1px dashed var(--cgpt-border-strong);\n  border-radius: 10px;\n  color: var(--cgpt-fg-3);\n  font-size: 12.5px;\n}\n\n.cgpt-ui-pending summary {\n  margin-top: 4px;\n  cursor: pointer;\n}\n\n.cgpt-ui-pending pre {\n  max-height: 200px;\n  overflow: auto;\n  margin: 8px 0 0;\n  padding: 8px;\n  border-radius: 8px;\n  background: var(--cgpt-code-bg);\n  font-family: var(--cgpt-mono);\n  font-size: 12px;\n  white-space: pre-wrap;\n}\n\n/* Layout: column count follows the available width, then content width. */\n.cgpt-ui-row,\n.cgpt-ui-col,\n.cgpt-ui-grid {\n  display: grid;\n  gap: 8px;\n  min-width: 0;\n}\n\n.cgpt-ui-row {\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));\n}\n\n.cgpt-ui-col {\n  grid-template-columns: minmax(0, 1fr);\n}\n\n.cgpt-ui-grid-1 { grid-template-columns: minmax(0, 1fr); }\n.cgpt-ui-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.cgpt-ui-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n.cgpt-ui-grid-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n\n.cgpt-ui-row > *,\n.cgpt-ui-col > *,\n.cgpt-ui-grid > * {\n  min-width: 0;\n}\n\n/* Stats: 1 item becomes a hero, 2-4 share a row, more wrap. */\n.cgpt-ui-stats {\n  display: grid;\n  gap: 8px;\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 104px), 1fr));\n}\n\n.cgpt-ui-stat {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding: 10px 12px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 10px;\n  background: var(--cgpt-surface-2);\n  min-width: 0;\n}\n\n.cgpt-ui-stat-value {\n  font-size: 22px;\n  font-weight: 650;\n  line-height: 1.2;\n  letter-spacing: -0.01em;\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-ui-stat-label {\n  font-size: 11.5px;\n  color: var(--cgpt-fg-3);\n}\n\n.cgpt-ui-stat-delta {\n  font-size: 11.5px;\n  color: var(--cgpt-fg-2);\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-ui-stats > .cgpt-ui-stat:only-child {\n  grid-column: 1 / -1;\n}\n\n.cgpt-ui-stats > .cgpt-ui-stat:only-child .cgpt-ui-stat-value,\n.cgpt-ui > .cgpt-ui-stat:only-child .cgpt-ui-stat-value {\n  font-size: 30px;\n}\n\n.cgpt-ui > .cgpt-ui-stat:only-child {\n  padding: 14px 16px;\n}\n\n/* Tables: full width, scroll only when columns cannot shrink. */\n.cgpt-ui-table-wrap {\n  min-width: 0;\n  overflow-x: auto;\n}\n\n.cgpt-ui-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 13px;\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-ui-table th,\n.cgpt-ui-table td {\n  padding: 7px 10px;\n  border-bottom: 1px solid var(--cgpt-border);\n  text-align: left;\n  vertical-align: top;\n}\n\n.cgpt-ui-table th {\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-3);\n  font-size: 11.5px;\n  font-weight: 600;\n  white-space: nowrap;\n}\n\n.cgpt-ui-table td {\n  color: var(--cgpt-fg);\n}\n\n.cgpt-ui-table td:first-child {\n  color: var(--cgpt-fg-2);\n}\n\n.cgpt-ui-table tbody tr:last-child td {\n  border-bottom: 0;\n}\n\n/* Charts */\n.cgpt-ui-chart {\n  gap: 10px;\n}\n\n.cgpt-ui-chart-head {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px 10px;\n}\n\n.cgpt-ui-tabs {\n  display: inline-flex;\n  gap: 2px;\n  padding: 2px;\n  border-radius: 8px;\n  background: var(--cgpt-surface-3);\n}\n\n.cgpt-ui-tab {\n  padding: 3px 10px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--cgpt-fg-3);\n  font: inherit;\n  font-size: 11.5px;\n  cursor: pointer;\n}\n\n.cgpt-ui-tab.is-active {\n  background: var(--cgpt-surface);\n  color: var(--cgpt-fg);\n  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.12);\n}\n\n.cgpt-ui-bars {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n\n.cgpt-ui-bar-row {\n  display: grid;\n  grid-template-columns: minmax(56px, max-content) minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 10px;\n  font-size: 12.5px;\n}\n\n.cgpt-ui-bar-label {\n  overflow: hidden;\n  color: var(--cgpt-fg-2);\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.cgpt-ui-bar-track {\n  height: 8px;\n  border-radius: 999px;\n  background: var(--cgpt-surface-3);\n  overflow: hidden;\n}\n\n.cgpt-ui-bar-fill {\n  height: 100%;\n  min-width: 2px;\n  border-radius: 999px;\n  background: var(--cgpt-ui-1);\n  transition: width 0.35s ease;\n}\n\n.cgpt-ui-bar-value {\n  color: var(--cgpt-fg);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n\n.cgpt-ui-svg {\n  display: block;\n  width: 100%;\n  color: var(--cgpt-ui-1);\n  overflow: visible;\n}\n\n.cgpt-ui-path {\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.75;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n  vector-effect: non-scaling-stroke;\n}\n\n.cgpt-ui-svg circle {\n  fill: currentColor;\n}\n\n.cgpt-ui-axis {\n  display: flex;\n  justify-content: space-between;\n  gap: 6px;\n  margin-top: 4px;\n  overflow: hidden;\n  font-size: 11px;\n  color: var(--cgpt-fg-3);\n}\n\n.cgpt-ui-axis span {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.cgpt-ui-donut {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 14px;\n}\n\n.cgpt-ui-donut svg {\n  flex: none;\n}\n\n.cgpt-ui-legend {\n  display: flex;\n  flex: 1 1 140px;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n}\n\n.cgpt-ui-legend-row {\n  display: grid;\n  grid-template-columns: 8px minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 8px;\n  font-size: 12px;\n}\n\n.cgpt-ui-legend-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n}\n\n.cgpt-ui-legend-label {\n  overflow: hidden;\n  color: var(--cgpt-fg-2);\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.cgpt-ui-legend-value {\n  color: var(--cgpt-fg);\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-ui-arc {\n  fill: none;\n  stroke-width: 6;\n}\n\n.cgpt-ui-arc-0 { stroke: var(--cgpt-ui-1); }\n.cgpt-ui-arc-1 { stroke: var(--cgpt-ui-2); }\n.cgpt-ui-arc-2 { stroke: var(--cgpt-ui-3); }\n.cgpt-ui-arc-3 { stroke: var(--cgpt-ui-4); }\n\n.cgpt-ui-legend-dot.cgpt-ui-arc-0 { background: var(--cgpt-ui-1); }\n.cgpt-ui-legend-dot.cgpt-ui-arc-1 { background: var(--cgpt-ui-2); }\n.cgpt-ui-legend-dot.cgpt-ui-arc-2 { background: var(--cgpt-ui-3); }\n.cgpt-ui-legend-dot.cgpt-ui-arc-3 { background: var(--cgpt-ui-4); }\n\n/* Steps: desc is optional, so a bare step collapses to one line. */\n.cgpt-ui-steps {\n  display: flex;\n  flex-direction: column;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n\n.cgpt-ui-step {\n  display: grid;\n  grid-template-columns: 20px minmax(0, 1fr);\n  gap: 10px;\n  padding: 8px 0;\n  border-bottom: 1px dashed var(--cgpt-border);\n}\n\n.cgpt-ui-step:first-child { padding-top: 0; }\n.cgpt-ui-step:last-child { padding-bottom: 0; border-bottom: 0; }\n\n.cgpt-ui-step-index {\n  display: grid;\n  place-items: center;\n  width: 20px;\n  height: 20px;\n  border-radius: 50%;\n  background: var(--cgpt-surface-3);\n  color: var(--cgpt-fg-2);\n  font-size: 11px;\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-ui-step.cgpt-ui-tone-success .cgpt-ui-step-index {\n  background: var(--cgpt-done);\n  color: #fff;\n}\n\n.cgpt-ui-step.cgpt-ui-tone-danger .cgpt-ui-step-index {\n  background: var(--cgpt-danger);\n  color: #fff;\n}\n\n.cgpt-ui-step-title {\n  color: var(--cgpt-fg);\n  font-size: 13.5px;\n  line-height: 1.5;\n}\n\n.cgpt-ui-step-desc {\n  color: var(--cgpt-fg-3);\n  font-size: 12.5px;\n  line-height: 1.55;\n}\n\n/* Progress */\n.cgpt-ui-progress {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n\n.cgpt-ui-progress-head {\n  display: flex;\n  justify-content: space-between;\n  gap: 10px;\n  color: var(--cgpt-fg-2);\n  font-size: 12px;\n}\n\n.cgpt-ui-progress-value {\n  color: var(--cgpt-fg-3);\n  font-variant-numeric: tabular-nums;\n}\n\n.cgpt-ui-progress-track {\n  height: 6px;\n  border-radius: 999px;\n  background: var(--cgpt-surface-3);\n  overflow: hidden;\n}\n\n.cgpt-ui-progress-fill {\n  height: 100%;\n  border-radius: 999px;\n  background: var(--cgpt-ui-1);\n  transition: width 0.35s ease;\n}\n\n.cgpt-ui-progress-fill.cgpt-ui-tone-warn { background: var(--cgpt-ui-3); }\n.cgpt-ui-progress-fill.cgpt-ui-tone-danger { background: var(--cgpt-danger); }\n.cgpt-ui-progress-fill.cgpt-ui-tone-success { background: var(--cgpt-done); }\n\n/* Callouts, tags, key/value */\n.cgpt-ui-callout {\n  display: flex;\n  gap: 8px;\n  padding: 10px 12px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 10px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-2);\n  font-size: 13.5px;\n}\n\n.cgpt-ui-callout::before {\n  content: \"\";\n  flex: none;\n  width: 3px;\n  border-radius: 3px;\n  background: var(--cgpt-ui-1);\n}\n\n.cgpt-ui-callout.cgpt-ui-tone-warn::before { background: var(--cgpt-ui-3); }\n.cgpt-ui-callout.cgpt-ui-tone-success::before { background: var(--cgpt-done); }\n.cgpt-ui-callout.cgpt-ui-tone-danger::before { background: var(--cgpt-danger); }\n\n.cgpt-ui-stat.cgpt-ui-tone-danger .cgpt-ui-stat-value { color: var(--cgpt-danger); }\n.cgpt-ui-stat.cgpt-ui-tone-success .cgpt-ui-stat-value { color: var(--cgpt-done); }\n\n.cgpt-ui-tags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n\n.cgpt-ui-tag {\n  padding: 2px 9px;\n  border: 1px solid var(--cgpt-border);\n  border-radius: 999px;\n  background: var(--cgpt-surface-2);\n  color: var(--cgpt-fg-2);\n  font-size: 11.5px;\n}\n\n.cgpt-ui-kv {\n  gap: 2px;\n}\n\n.cgpt-ui-kv-row {\n  display: grid;\n  grid-template-columns: minmax(64px, 40%) minmax(0, 1fr);\n  gap: 12px;\n  padding: 4px 0;\n  font-size: 13px;\n}\n\n.cgpt-ui-kv-key {\n  color: var(--cgpt-fg-3);\n}\n\n.cgpt-ui-kv-value {\n  color: var(--cgpt-fg);\n  font-variant-numeric: tabular-nums;\n}\n\n/* Narrow viewports: fold multi-column groups instead of squeezing them. */\n@media (max-width: 600px) {\n  .cgpt-ui-grid-3,\n  .cgpt-ui-grid-4 {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n\n  .cgpt-ui-grid-2 {\n    grid-template-columns: minmax(0, 1fr);\n  }\n\n  .cgpt-ui-kv-row {\n    grid-template-columns: minmax(0, 1fr);\n    gap: 0;\n  }\n\n  .cgpt-ui-donut {\n    flex-direction: column;\n    align-items: flex-start;\n  }\n}\n"
    const NS = 'dsh-cgpt-stream'
    const STYLE_KEY = 'dsh-cgpt-stream/view.css'

    /** Join truthy class names. */
    function cx() {
      return Array.prototype.filter.call(arguments, Boolean).join(' ')
    }

    /** Read plain text from a ContentBlock list without assuming one shape. */
    function textOf(blocks) {
      if (!Array.isArray(blocks)) return ''
      const out = []
      for (const block of blocks) {
        if (typeof block === 'string') { out.push(block); continue }
        if (block && typeof block.text === 'string') out.push(block.text)
      }
      return out.join('\n').trim()
    }

    /** Images/files are out of scope for this transcript prototype, but count them. */
    function attachmentCount(blocks) {
      if (!Array.isArray(blocks)) return 0
      let count = 0
      for (const block of blocks) {
        if (block && (block.type === 'image' || block.type === 'file')) count++
      }
      return count
    }

    /* One formatter for every timestamp: toLocaleTimeString with options would
       build a new Intl.DateTimeFormat on each call, and that dominated renders. */
    let timeFormat = null
    function fmtTime(ms) {
      if (!Number.isFinite(ms)) return ''
      try {
        if (!timeFormat) timeFormat = new Intl.DateTimeFormat([], { hour: '2-digit', minute: '2-digit' })
        return timeFormat.format(new Date(ms))
      } catch (error) {
        return ''
      }
    }

    /** The host's own version when the boot payload provides it. */
    function hostVersion() {
      try {
        const boot = typeof window !== 'undefined' ? window.__DSH_BOOT__ : null
        return boot && boot.release && boot.release.version ? String(boot.release.version) : ''
      } catch (error) {
        return ''
      }
    }

    function fmtCount(value) {
      if (!Number.isFinite(value)) return ''
      if (value < 1000) return String(value)
      if (value < 1000000) return (value / 1000).toFixed(value < 10000 ? 1 : 0) + 'k'
      return (value / 1000000).toFixed(1) + 'M'
    }

    function truncate(text, max) {
      const value = String(text == null ? '' : text)
      if (value.length <= max) return value
      return value.slice(0, max) + '\n… 已截断（共 ' + value.length + ' 字符）'
    }

    function compact(text, max) {
      const value = String(text == null ? '' : text).replace(/\s+/g, ' ').trim()
      return value.length > max ? value.slice(0, max - 1) + '…' : value
    }

    function prettyJson(raw) {
      if (typeof raw !== 'string' || raw === '') return ''
      try { return JSON.stringify(JSON.parse(raw), null, 2) } catch (error) { return raw }
    }

    /** mcp__server__tool -> tool, functions.foo -> foo; keep the full name in title. */
    function toolDisplayName(name) {
      if (typeof name !== 'string' || name === '') return '工具'
      if (name.indexOf('mcp__') === 0) {
        const at = name.lastIndexOf('__')
        if (at > 5) return name.slice(at + 2)
      }
      const dot = name.lastIndexOf('.')
      return dot >= 0 ? name.slice(dot + 1) : name
    }

    /* The Web client's module table already ships the transcript's own renderer
       and clipboard; re-implementing either is how they drift apart. A host that
       dropped or renamed the module degrades to plain text instead of failing. */
    let HOST_UI = null
    try { HOST_UI = require('@deepseek-ai/dsh-client-ui-primitives') } catch (error) { HOST_UI = null }
    const HOST_MARKDOWN = HOST_UI && HOST_UI.MarkdownText
    const useHostCopy = (HOST_UI && HOST_UI.useClipboardCopy) || function useCopyFallback() {
      return { copied: false, onCopy() {} }
    }
    const MD_LABELS = {
      code: {
        copyLabel: '复制',
        copiedLabel: '已复制',
        toolbarLabels: { codeLabel: '代码', wrapLabel: '自动换行', unwrapLabel: '取消换行' },
      },
      footnotes: '脚注',
    }

    function installStyles() {
      if (typeof document === 'undefined') return null
      const selector = 'style[data-dsh-cgpt-stream="' + STYLE_KEY + '"]'
      const existing = document.querySelector(selector)
      if (existing) return existing
      const tag = document.createElement('style')
      tag.dataset.dshCgptStream = STYLE_KEY
      tag.dataset.plugin = NS
      tag.textContent = CSS
      document.head.appendChild(tag)
      return tag
    }

    /** Best-effort error text for a thrown value. */
    function describeError(error) {
      if (error instanceof Error) return error.message
      return String(error)
    }

    /** Turn a node Location into its turn number; the official shape is nested. */
    function nodeTurn(node) {
      const location = node && node.location
      if (location && (location.kind === 'turn' || location.kind === 'step')) {
        const turn = location.turn && location.turn.turn
        if (Number.isFinite(turn)) return turn
      }
      const data = node && node.data
      return data && Number.isFinite(data.turn) ? data.turn : null
    }

    function newAssistant(key, turn, time) {
      return {
        kind: 'assistant',
        key: 'assistant-' + String(turn == null ? 'x' : turn) + '-' + key,
        turn,
        parts: [],
        running: false,
        interrupted: false,
        settled: false,
        closed: false,
        pending: false,
        time: Number.isFinite(time) ? time : null,
        tail: null,
        usage: null,
        attachments: 0,
      }
    }

    /** Merge adjacent text/reasoning fragments so stream updates do not fragment the DOM. */
    function appendPart(item, part) {
      const last = item.parts[item.parts.length - 1]
      if ((part.type === 'text' || part.type === 'reasoning') && last && last.type === part.type) {
        last.text += part.text
        return
      }
      item.parts.push(part)
    }

    /**
     * Project ChatSnapshot nodes into transcript items.
     *
     * Assistant steps and tool calls of one turn become one assistant item, in
     * node order. Context, system prompts, turn process rows, commands and other
     * non-conversation nodes are deliberately skipped.
     */
    /**
     * Project ChatSnapshot nodes into transcript items.
     *
     * Assistant steps and tool calls of one turn become one assistant item, in
     * node order. Context, system prompts, turn process rows, commands and other
     * non-conversation nodes are deliberately skipped.
     *
     * Pass the same `cache` object between renders: an unchanged prefix keeps its
     * item objects, so a streamed token only re-projects the last turn.
     */
    function buildItems(snapshot, cache) {
      const order = snapshot && snapshot.order
      const nodes = snapshot && snapshot.nodes
      if (!Array.isArray(order) || !nodes || typeof nodes.get !== 'function') return []
      const read = (key) => {
        try { return nodes.get(key) } catch (error) { return undefined }
      }
      const prev = cache && Array.isArray(cache.order) && Array.isArray(cache.nodesRef) && Array.isArray(cache.raw) ? cache : null
      if (prev && cache.snapshot === snapshot) return prev.items

      /* Find the first order slot whose node object changed: everything before it
         is settled history whose projected items can be reused as they are. */
      let start = 0
      let carry = []
      let carryMarks = []
      let carryOut = []
      if (prev) {
        const common = Math.min(order.length, prev.order.length)
        let diff = common
        /* One tight loop with the accessor hoisted: this runs on every stream
           chunk, and a megabyte thread holds thousands of keys. */
        try {
          const getNode = nodes.get
          for (let index = 0; index < common; index++) {
            if (order[index] !== prev.order[index] || getNode.call(nodes, order[index]) !== prev.nodesRef[index]) {
              diff = index
              break
            }
          }
        } catch (error) {
          diff = 0
        }
        if (diff === common && order.length === prev.order.length) return prev.items
        if (diff > 0) {
          if (diff >= prev.order.length) {
            /* Appended rows only: everything before them is final. */
            start = diff
            carry = prev.raw.slice()
            carryMarks = prev.marks.slice()
            carryOut = prev.out.slice()
          } else {
            /* Re-project from the last user row at or before the change. */
            let mark = null
            for (const entry of prev.marks) if (entry.index <= diff) mark = entry
            if (mark && mark.after <= prev.raw.length) {
              if (diff > mark.index) {
                /* The user row itself is unchanged; keep it and its prefix. */
                start = mark.index + 1
                carry = prev.raw.slice(0, mark.after)
                carryMarks = prev.marks.filter((entry) => entry.index <= mark.index)
                carryOut = prev.out.slice(0, mark.outAfter)
              } else {
                /* The user row changed too; rebuild the turn from it. */
                start = mark.index
                carry = prev.raw.slice(0, mark.before)
                carryMarks = prev.marks.filter((entry) => entry.index < mark.index)
                carryOut = prev.out.slice(0, mark.outAfter - mark.pushed)
              }
            }
          }
        }
      }

      const items = carry
      const marks = carryMarks
      const rawBase = items.length
      const markBase = marks.length
      let current = null
      const flush = () => {
        /* A later turn-tail can still close an empty row across an error or note. */
        if (current) items.push(current)
        current = null
      }

      for (let index = start; index < order.length; index++) {
        const key = order[index]
        const node = read(key)
        if (!node || node.visibility === 'hidden') continue
        const data = node.data || {}

        if (node.kind === 'user' || node.kind === 'steering') {
          flush()
          const before = items.length
          const text = textOf(data.content)
          const attachments = attachmentCount(data.content)
          if (text || attachments > 0) {
            items.push({
              kind: 'user',
              key: 'user-' + key,
              role: node.kind,
              text,
              attachments,
              time: data.time,
              seq: data.seq,
            })
          }
          marks.push({ index, before, after: items.length, pushed: items.length - before })
          continue
        }

        if (node.kind === 'assistant-step') {
          const turn = nodeTurn(node)
          if (!current || current.turn !== turn) {
            flush()
            current = newAssistant(key, turn, data.time)
          }
          if (data.status === 'running') current.running = true
          if (data.status === 'interrupted') current.interrupted = true
          if (data.status !== 'running' && data.status !== 'interrupted') current.settled = true
          if (Number.isFinite(data.time) && current.time == null) current.time = data.time
          const blocks = Array.isArray(data.blocks) ? data.blocks : []
          for (const block of blocks) {
            if (!block) continue
            if (block.kind === 'text' && block.text) appendPart(current, { type: 'text', text: block.text })
            else if (block.kind === 'reasoning' && block.text) appendPart(current, { type: 'reasoning', text: block.text })
            else if (block.kind === 'image') current.attachments++
          }
          continue
        }

        if (node.kind === 'tool-call') {
          const turn = nodeTurn(node)
          if (!current || current.turn !== turn) {
            flush()
            current = newAssistant(key, turn, null)
          }
          const root = data.root
          current.parts.push({ type: 'tool', tool: root, key: 'tool-' + key })
          if (!root || !('kind' in root)) current.running = true
          continue
        }

        if (node.kind === 'turn-tail') {
          let target = current && current.turn === data.turn ? current : null
          if (!target) {
            for (let index = items.length - 1; index >= 0; index--) {
              if (items[index].kind === 'assistant' && items[index].turn === data.turn) {
                target = items[index]
                break
              }
            }
          }
          if (target) {
            target.tail = data
            target.usage = data.tokenUsage || null
            target.running = false
            target.closed = true
            if (target === current) flush()
          }
          continue
        }

        if (node.kind === 'turn-error') {
          flush()
          items.push({
            kind: 'error',
            key: 'error-' + key,
            message: data.message || '本轮失败',
            code: data.code || '',
            time: data.time,
          })
          continue
        }

        if (node.kind === 'turn-max-tokens') {
          flush()
          items.push({ kind: 'note', key: 'note-' + key, text: '本轮达到输出上限，回答可能被截断。' })
          continue
        }

        if (node.kind === 'compaction') {
          flush()
          items.push({
            kind: 'note',
            key: 'note-' + key,
            text: '上下文已压缩',
            summary: typeof data.summary === 'string' ? data.summary : '',
          })
          continue
        }

        if (node.kind === 'model-retry') {
          flush()
          const state = data.current && data.current.retryState
          const location = node.location
          const closed = Boolean(location && ((location.step && location.step.status === 'closed') || (location.turn && location.turn.status === 'closed')))
          const active = !closed && (state === 'scheduled' || state === 'started')
          const label = active ? '模型请求重试中…' : state === 'cancelled' || (closed && state === 'scheduled') ? '模型请求重试已取消' : '模型请求已重试'
          items.push({ kind: 'note', key: 'note-' + key, text: label })
          continue
        }
      }

      flush()
      /* Filter the reused prefix once, then only the rebuilt tail: an empty
         assistant row can still gain a tail later, so this runs after the loop. */
      const out = carryOut
      let cursor = markBase
      for (let position = rawBase; position <= items.length; position++) {
        while (cursor < marks.length && marks[cursor].after <= position) {
          marks[cursor].outAfter = out.length
          cursor++
        }
        const item = items[position]
        if (item && (item.kind !== 'assistant' || item.parts.length || item.running || item.interrupted || item.tail)) out.push(markItem(item))
      }
      if (cache) {
        cache.order = order
        cache.snapshot = snapshot
        cache.nodesRef = prev && start > 0
          ? prev.nodesRef.slice(0, start).concat(order.slice(start).map(read))
          : order.map(read)
        cache.raw = items
        cache.out = out
        cache.items = out
        cache.marks = marks
      }
      return out
    }
    /** A running turn with no assistant row yet still needs a visible thinking row. */
    function withPending(items, snapshot) {
      const timeline = snapshot && snapshot.timeline
      const turnOrder = timeline && timeline.turnOrder
      if (!Array.isArray(turnOrder) || turnOrder.length === 0) return items
      const latest = turnOrder[turnOrder.length - 1]
      let location = null
      try { location = timeline.turns && typeof timeline.turns.get === 'function' ? timeline.turns.get(latest) : null } catch (error) { location = null }
      if (!location || location.status === 'closed') return items
      let assistant = null
      for (let index = items.length - 1; index >= 0; index--) {
        if (items[index].kind === 'assistant' && items[index].turn === latest) {
          assistant = items[index]
          break
        }
      }
      if (assistant) {
        if (!assistant.closed && !assistant.running && !assistant.interrupted) {
          assistant.pending = true
          markItem(assistant)
        }
        return items
      }
      const placeholder = {
        kind: 'assistant',
        key: 'pending-' + String(latest),
        turn: latest,
        parts: [],
        running: true,
        interrupted: false,
        settled: false,
        closed: false,
        pending: true,
        time: null,
        tail: null,
        usage: null,
        attachments: 0,
      }
      return items.concat(markItem(placeholder))
    }

    /** Text a user can copy from one assistant item. */
    function assistantText(item) {
      if (!item) return ''
      return item.parts
        .filter((part) => part.type === 'text' && part.text)
        .map((part) => part.text)
        .join('\n\n')
        .trim()
    }
    /* Runtime switches: declared as volatile fields on the Host Config, read and
       written through the host settings service so they survive reloads. */
    const SETTINGS_NS = ['cgpt-stream', 'dsh-cgpt-stream']
    const SETTING_DEFS = [
      { key: 'cards', label: 'dsh-ui 卡片', hint: '渲染 ```dsh-ui JSON 围栏为卡片' },
      { key: 'openui', label: 'OpenUI 卡片', hint: '渲染 ```openui / openui-lang 围栏' },
      { key: 'draft', label: '草稿确认回填', hint: '卡片里的选择与输入可预览后回填输入区' },
      { key: 'windowing', label: '长会话窗口化', hint: '只挂载最近 80 条，更早的按需加载' },
      { key: 'copy', label: '复制按钮', hint: '消息与工具结果上的复制操作' },
      { key: 'tools', label: '工具调用', hint: '显示工具调用卡片' },
      { key: 'reasoning', label: '思考过程', hint: '显示思考过程块' },
      { key: 'usage', label: 'token 用量', hint: '显示每轮 token 统计' },
    ]
    const SETTING_KEYS = SETTING_DEFS.map((def) => def.key)
    const DEFAULT_SETTINGS = Object.freeze(SETTING_KEYS.reduce((out, key) => { out[key] = true; return out }, {}))

    /* Only an explicit false from the config projection turns a feature off. */
    function normalizeSettings(value) {
      const out = {}
      for (const key of SETTING_KEYS) out[key] = Boolean(!value || value[key] !== false)
      return out
    }

    function settingsUnwrap(response) {
      if (!response || typeof response !== 'object' || typeof response.ok !== 'boolean') return response
      if (!response.ok) {
        const error = response.error
        throw new Error(error && typeof error === 'object' && typeof error.message === 'string'
          ? error.message : 'settings request was refused')
      }
      return response.value
    }

    function settingsTimeout(promise, ms, label) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(label + ' timed out after ' + ms + ' ms')), ms)
        Promise.resolve(promise).then(
          (value) => { clearTimeout(timer); resolve(value) },
          (error) => { clearTimeout(timer); reject(error) }
        )
      })
    }

    function looksLikeSettings(view) {
      if (!view || typeof view !== 'object') return false
      const value = view.value && typeof view.value === 'object' ? view.value : {}
      if (SETTING_KEYS.some((key) => typeof value[key] === 'boolean')) return true
      const schema = view.schema && typeof view.schema === 'object' ? view.schema : null
      const fields = schema && (schema.dict || schema.properties)
      return Boolean(fields && typeof fields === 'object' && 'cards' in fields && 'windowing' in fields)
    }

    /* Entry ids are the primary key; a renamed mount still matches the schema. */
    function pickSettingsNamespace(result) {
      const namespaces = result && Array.isArray(result.namespaces) ? result.namespaces : []
      for (const id of SETTINGS_NS) {
        const exact = namespaces.find((view) => view && view.ns === id)
        if (exact !== undefined) return exact
      }
      return namespaces.find(looksLikeSettings) || null
    }

    async function readSettings(remote) {
      const service = remote && remote.settings
      if (!service || typeof service.describe !== 'function') {
        return { supported: false, writable: false, settings: DEFAULT_SETTINGS, ns: null, revision: null }
      }
      const result = settingsUnwrap(await service.describe())
      const view = pickSettingsNamespace(result)
      return {
        supported: true,
        writable: !(result && result.writable === false),
        settings: normalizeSettings(view && view.value),
        ns: view ? view.ns : null,
        revision: view && typeof view.revision === 'number' ? view.revision : null,
      }
    }

    async function writeSettings(remote, ns, revision, patch) {
      const service = remote && remote.settings
      if (!service || typeof service.update !== 'function') throw new Error('settings service unavailable')
      const args = [ns, patch]
      if (typeof revision === 'number') args.push(revision)
      return settingsUnwrap(await service.update(...args))
    }

    /* State lives in a small store so async describe/update results always
       reconcile with the latest local state; the component subscribes to it. */
    function createSettingsStore(remote) {
      const supported = Boolean(remote && remote.settings)
      let state = {
        settings: DEFAULT_SETTINGS,
        phase: supported ? 'loading' : 'unavailable',
        supported,
        writable: supported,
        ns: null,
        revision: null,
        pending: false,
        error: '',
      }
      const listeners = new Set()
      const set = (next) => { state = next; for (const listener of listeners) listener() }

      async function load() {
        if (!state.supported) return state
        try {
          const result = await settingsTimeout(readSettings(remote), 10000, 'settings/describe')
          set({
            ...state,
            settings: result.settings,
            phase: result.ns ? 'ready' : 'unavailable',
            writable: result.writable,
            ns: result.ns,
            revision: result.revision,
            pending: false,
            error: result.ns ? '' : '未找到插件设置命名空间，开关仅本次会话有效。',
          })
        } catch (error) {
          set({ ...state, phase: 'error', pending: false, error: describeError(error) })
        }
        return state
      }

      async function refresh() {
        try {
          const result = await settingsTimeout(readSettings(remote), 10000, 'settings/describe')
          set({
            ...state,
            settings: result.ns ? result.settings : state.settings,
            phase: result.ns ? 'ready' : 'unavailable',
            writable: result.writable,
            ns: result.ns,
            revision: result.revision,
            pending: false,
            error: result.ns ? '' : '未找到插件设置命名空间，开关仅本次会话有效。',
          })
        } catch (error) {
          set({ ...state, pending: false, error: describeError(error) })
        }
        return state
      }

      /* Toggle applies immediately, then persists to the plugin Config. A
         refusal rolls back and resyncs the revision for the next attempt. */
      async function toggle(key, value) {
        if (!Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) return state
        const want = value !== false
        if (state.pending || state.settings[key] === want) return state
        const prev = state
        const optimistic = normalizeSettings({ ...prev.settings, [key]: want })
        const canPersist = prev.phase === 'ready' && prev.writable !== false && prev.ns && remote && remote.settings
        if (!canPersist) {
          set({ ...prev, settings: optimistic, error: '' })
          return state
        }
        set({ ...prev, settings: optimistic, pending: true, error: '' })
        try {
          await settingsTimeout(writeSettings(remote, prev.ns, prev.revision, { [key]: want }), 15000, 'settings/update')
          let result = null
          for (let attempt = 0; attempt < 4; attempt++) {
            if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, [0, 120, 300, 700][attempt]))
            try { result = await settingsTimeout(readSettings(remote), 10000, 'settings/describe') } catch (error) { result = null }
            if (result && result.ns && result.settings[key] === want) break
          }
          const confirmed = Boolean(result && result.ns && result.settings[key] === want)
          set({
            ...state,
            settings: confirmed ? result.settings : state.settings,
            phase: 'ready',
            writable: result ? result.writable : state.writable,
            ns: result && result.ns ? result.ns : state.ns,
            revision: result && result.revision != null ? result.revision : state.revision,
            pending: false,
            error: '',
          })
        } catch (error) {
          set({ ...prev, settings: prev.settings, pending: false, error: describeError(error) })
          await refresh()
          set({ ...state, error: describeError(error) })
        }
        return state
      }

      return {
        getState: () => state,
        subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
        load,
        toggle,
      }
    }

    function SettingsPanel(props) {
      const state = props.state
      const variant = props.variant
      const locked = state.pending || state.phase === 'loading' || (state.phase === 'ready' && state.writable === false)
      const note = state.phase === 'loading' ? '正在读取设置…'
        : state.phase === 'unavailable' ? '设置服务不可用，开关仅本次会话有效。'
        : state.phase === 'error' ? '设置读取失败，开关仅本次会话有效。'
        : state.writable === false ? '设置当前为只读。'
        : '设置保存在插件配置中，刷新或重载后保持。'
      return e('div', { className: 'cgpt-settings', id: 'cgpt-settings-panel', role: 'dialog', 'aria-label': '视图设置' },
        e('div', { className: 'cgpt-settings-head' },
          e('strong', null, '视图设置'),
          e('button', { type: 'button', className: 'cgpt-settings-close', 'aria-label': '关闭设置', onClick: props.onClose }, '×')
        ),
        e('div', { className: 'cgpt-settings-label' }, '对话样式'),
        e('div', { className: 'cgpt-settings-styles', role: 'group', 'aria-label': '对话样式' },
          VARIANTS.map((entry) => e('button', {
            key: entry.id,
            type: 'button',
            className: cx('cgpt-settings-style', variant === entry.id && 'is-active'),
            'aria-pressed': variant === entry.id,
            onClick: () => props.onVariant(entry.id),
            title: entry.hint,
          }, e('b', null, entry.id), e('span', null, entry.name)))
        ),
        e('div', { className: 'cgpt-settings-label' }, '功能开关'),
        e('div', { className: 'cgpt-settings-list' },
          SETTING_DEFS.map((def) => e('label', { key: def.key, className: 'cgpt-settings-row', title: def.hint },
            e('span', { className: 'cgpt-settings-text' },
              e('span', { className: 'cgpt-settings-name' }, def.label),
              e('span', { className: 'cgpt-settings-hint' }, def.hint)
            ),
            e('input', {
              type: 'checkbox',
              role: 'switch',
              className: 'cgpt-settings-toggle',
              'aria-label': def.label,
              'data-cgpt-setting': def.key,
              checked: state.settings[def.key] !== false,
              disabled: locked,
              onChange: () => props.onToggle(def.key, state.settings[def.key] === false),
            })
          ))
        ),
        state.error ? e('div', { className: 'cgpt-settings-error', role: 'alert' }, state.error) : null,
        e('div', { className: 'cgpt-settings-note' }, note)
      )
    }

    /* Markdown belongs to the host: MarkdownText is the same renderer the native
       transcript uses (GFM, KaTeX, footnotes, code toolbars, URL sanitizing,
       incremental streaming parse). This file only splits out generated-UI fences
       the host cannot know about: ```dsh-ui carries JSON cards, ```openui carries
       OpenUI Lang (see 24-openui.js). Every other line passes through. */

    /* A shorter run, or a different marker, cannot close a code example. */
    function splitUiFences(source, features) {
      const lines = String(source ?? '').replace(/\r\n?/g, '\n').split('\n')
      const parts = []
      let start = 0
      for (let i = 0; i < lines.length; i++) {
        const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(lines[i])
        if (!open || (open[1][0] === '`' && open[2].includes('`'))) continue
        const marker = open[1]
        const lang = open[2].trim().split(/\s+/, 1)[0]
        const body = i + 1
        const close = new RegExp('^ {0,3}' + marker[0] + '{' + marker.length + ',}[ \t]*$')
        while (++i < lines.length && !close.test(lines[i])) {}
        if (marker !== '```' || !['dsh-ui', 'openui', 'openui-lang'].includes(lang)) continue
        if (features && ((lang === 'dsh-ui' && features.cards === false) || (lang !== 'dsh-ui' && features.openui === false))) continue
        if (body - 1 > start) parts.push({ kind: 'md', text: lines.slice(start, body - 1).join('\n') })
        parts.push({ kind: 'ui', lang: lang === 'dsh-ui' ? lang : 'openui',
          source: lines.slice(body, i).join('\n'), pending: i === lines.length })
        start = i + 1
      }
      if (start < lines.length) parts.push({ kind: 'md', text: lines.slice(start).join('\n') })
      return parts
    }

    /* For previews only: close the containers around the last complete child.
       Never guess a string/number, and never use repaired data for actions. */
    function previewPrefix(source, lang) {
      if (source.length > 65536) return ''
      const openui = lang === 'openui'
      const stack = []
      let quote = ''
      let end = 0
      let suffix = ''
      for (let i = 0; i < source.length; i++) {
        const c = source[i]
        if (quote) {
          if (c === '\\') i++
          else if (c === quote) quote = ''
        } else if (c === '"' || (openui && c === "'")) quote = c
        else if (openui && (c === '#' || (c === '/' && source[i + 1] === '/'))) {
          while (i < source.length && source[i] !== '\n') i++
        } else if (c === '(' || c === '[' || c === '{') {
          if (stack.length >= 64) break
          stack.push(c === '(' ? ')' : c === '[' ? ']' : '}')
        } else if (c === ')' || c === ']' || c === '}') {
          if (stack.pop() !== c) break
          if (c === (openui ? ')' : '}') || !stack.length) {
            end = i + 1
            suffix = stack.slice().reverse().join('')
          }
        }
      }
      return source.slice(0, end) + suffix
    }

    const UiFence = React.memo(function UiFence({ lang, source, pending, settings }) {
      const data = pending ? previewPrefix(source, lang) : source
      let items
      let detail
      let reason = lang === 'openui' ? 'OpenUI 内容未完整' : '组件数据不完整'
      if (lang === 'openui') {
        try { items = openuiProgram(data, pending).items } catch (error) {
          if (!pending) {
            reason = 'OpenUI 内容无法渲染'
            detail = error.message
          }
        }
      } else items = parseUiItems(data)
      if (!items) return e('div', { className: 'cgpt-ui-pending' },
        e('div', null, reason),
        detail ? e('div', { className: 'cgpt-ui-note' }, detail) : null,
        e('details', null, e('summary', null, '原始代码'), e('pre', null, source)))
      return renderUiItems(items, source, pending ? reason : '', settings)
    })

    function MarkdownBody(props) {
      const settings = props.settings || DEFAULT_SETTINGS
      const parts = React.useMemo(() => splitUiFences(props.text, props.settings), [props.text, props.settings])
      return parts.map((part, index) => part.kind === 'ui'
        ? e(UiFence, { key: 'ui-' + index, lang: part.lang, source: part.source, pending: part.pending, settings })
        : HOST_MARKDOWN
          ? e(HOST_MARKDOWN, {
            key: 'md-' + index,
            text: part.text,
            streaming: Boolean(props.streaming),
            labels: MD_LABELS,
          })
          : e('div', { key: 'md-' + index }, part.text))
    }

    /* Memoized: settled messages keep the same text and must not re-render. */
    const Markdown = React.memo(function Markdown(props) {
      return e('div', { className: cx('cgpt-md', props.className) },
        e(MarkdownBody, { text: props.text, streaming: props.streaming, settings: props.settings }))
    })

/* OpenUI Lang (https://github.com/thesysdev/openui): one `id = Component(...)`
   statement per line, positional arguments mapped by OPENUI_PARAMS. Only the
   static subset is rendered — literals, arrays, objects, references and calls.
   Variables ($x), functions (@f), ternaries and operators show the source
   instead of guessing; the tree never reaches innerHTML. */

/* Parameter order per component name (lowercased). Anything missing here
   renders through the generic card fallback below. */
const OPENUI_PARAMS = {
  card: ['title', 'items'],
  collapse: ['title', 'items'],
  choices: ['label', 'options'],
  select: ['label', 'options'],
  input: ['label', 'placeholder'],
  button: ['label', 'action'],
  stack: ['items'],
  row: ['items'],
  col: ['items'],
  grid: ['cols', 'items'],
  callout: ['content', 'tone'],
  table: ['title', 'columns', 'rows'],
  chart: ['kind', 'title', 'unit', 'data'],
  steps: ['title', 'steps'],
  progress: ['title', 'items'],
  tags: ['items'],
  stat: ['label', 'value', 'delta', 'tone'],
  stats: ['items'],
  keyvalue: ['pairs'],
  text: ['content'],
  textcontent: ['content'],
  title: ['content'],
  cardheader: ['content'],
}

const OPENUI_PUNCT = '()[]{},:='

function openuiIsDigit(ch) {
  return ch >= '0' && ch <= '9'
}

function openuiTokens(source) {
  if (source.length > 65536) throw new Error('超出 OpenUI 源码上限')
  const tokens = []
  const text = String(source == null ? '' : source)
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    if (ch === '\n') { tokens.push({ t: 'nl' }); i++; continue }
    if (ch === ' ' || ch === '\t' || ch === '\r') { i++; continue }
    if (ch === '#' || (ch === '/' && text[i + 1] === '/')) {
      while (i < text.length && text[i] !== '\n') i++
      continue
    }
    if (ch === '"' || ch === "'") {
      let value = ''
      i++
      while (i < text.length && text[i] !== ch) {
        if (text[i] === '\\' && i + 1 < text.length) {
          const esc = text[i + 1]
          value += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc
          i += 2
        } else value += text[i++]
      }
      if (i >= text.length) throw new Error('字符串缺少结束引号')
      i++
      tokens.push({ t: 'str', v: value })
      continue
    }
    if (ch === '-' || openuiIsDigit(ch)) {
      const start = i
      if (ch === '-') i++
      while (openuiIsDigit(text[i])) i++
      if (text[i] === '.') {
        i++
        while (openuiIsDigit(text[i])) i++
      }
      if (text[i] === 'e' || text[i] === 'E') {
        i++
        if (text[i] === '+' || text[i] === '-') i++
        while (openuiIsDigit(text[i])) i++
      }
      const raw = text.slice(start, i)
      const value = Number(raw)
      if (!Number.isFinite(value)) throw new Error('无效数字 ' + raw)
      tokens.push({ t: 'num', v: value })
      continue
    }
    if (/[A-Za-z_]/.test(ch)) {
      const start = i
      while (i < text.length && /[A-Za-z0-9_]/.test(text[i])) i++
      tokens.push({ t: 'ident', v: text.slice(start, i) })
      continue
    }
    if (OPENUI_PUNCT.indexOf(ch) >= 0) { tokens.push({ t: ch }); i++; continue }
    throw new Error('不支持的语法 ' + JSON.stringify(ch))
  }
  return tokens
}

/** Parse the statement map: every line is `id = expression`. */
function openuiStatements(source) {
  const tokens = openuiTokens(source)
  const statements = new Map()
  let pos = 0

  function peek() { return tokens[pos] }
  function skipLines() { while (pos < tokens.length && tokens[pos].t === 'nl') pos++ }
  function take(type) {
    if (!tokens[pos]) throw new Error('语句意外结束')
    if (tokens[pos].t !== type) throw new Error('这里需要 ' + type)
    return tokens[pos++]
  }

  function list(end) {
    pos++
    skipLines()
    const items = []
    while (peek() && peek().t !== end) {
      items.push(expression())
      skipLines()
      if (peek() && peek().t === end) break
      take(',')
      skipLines()
    }
    take(end)
    return items
  }

  function objectEntries() {
    pos++
    skipLines()
    const entries = []
    if (peek() && peek().t === '}') { pos++; return entries }
    for (;;) {
      const key = peek()
      if (!key || (key.t !== 'ident' && key.t !== 'str')) throw new Error('对象键需要名称或字符串')
      pos++
      skipLines()
      take(':')
      skipLines()
      entries.push([key.v, expression()])
      skipLines()
      if (peek() && peek().t === ',') { pos++; skipLines(); continue }
      if (peek() && peek().t === '}') { pos++; return entries }
      throw new Error('对象项之间需要逗号或 }')
    }
  }

  function expression() {
    const token = peek()
    if (!token) throw new Error('表达式意外结束')
    if (token.t === 'str' || token.t === 'num') { pos++; return { kind: 'value', value: token.v } }
    if (token.t === '[') return { kind: 'array', items: list(']') }
    if (token.t === '{') return { kind: 'object', entries: objectEntries() }
    if (token.t === 'ident') {
      pos++
      if (token.v === 'true') return { kind: 'value', value: true }
      if (token.v === 'false') return { kind: 'value', value: false }
      if (token.v === 'null') return { kind: 'value', value: null }
      if (peek() && peek().t === '(') return { kind: 'call', name: token.v, args: list(')') }
      return { kind: 'ref', name: token.v }
    }
    throw new Error('这里只支持静态组件数据')
  }

  skipLines()
  while (pos < tokens.length) {
    const id = take('ident')
    take('=')
    statements.set(id.v, expression())
    if (pos < tokens.length && tokens[pos].t !== 'nl') throw new Error('语句之间需要换行')
    skipLines()
  }
  return statements
}

/* Resolve directly into the card vocabulary. Bound expansion here, before the
   renderer: a small set of shared references can describe a very large tree. */
function openuiProgram(source, preview = false) {
  const statements = openuiStatements(source)
  if (!statements.has('root')) throw new Error('缺少 root 语句')
  const stack = new Set()
  const components = new Set()
  let left = 4096

  function resolve(value) {
    if (--left < 0 || stack.size > 64) throw new Error('超出 OpenUI 展开上限')
    if (value.kind === 'value') return value.value
    if (value.kind === 'ref') {
      if (stack.has(value.name)) throw new Error('引用成环 ' + value.name)
      if (!statements.has(value.name)) throw new Error('缺少引用 ' + value.name)
      stack.add(value.name)
      const result = resolve(statements.get(value.name))
      stack.delete(value.name)
      return result
    }
    if (value.kind === 'array') {
      const items = preview ? value.items.filter((v) => v.kind !== 'ref' || statements.has(v.name)) : value.items
      return items.map(resolve)
    }
    if (value.kind === 'object') return Object.fromEntries(value.entries.map(([key, item]) => [key, resolve(item)]))

    const name = value.name.toLowerCase()
    const known = Object.hasOwn(OPENUI_PARAMS, name)
    const type = !known || name === 'stack' ? 'card'
      : ['title', 'cardheader', 'textcontent'].includes(name) ? 'text' : name
    const params = name === 'table' && value.args.length === 2 ? ['columns', 'rows']
      : known ? OPENUI_PARAMS[name] : OPENUI_PARAMS.card
    if (value.args.length > params.length) throw new Error('参数过多 ' + value.name)
    const item = { type }
    if (!known) item.unsupported = true
    value.args.forEach((arg, i) => { item[params[i]] = resolve(arg) })
    if (['card', 'collapse', 'row', 'col', 'grid'].includes(type)) {
      const children = item.items ?? []
      item.items = (Array.isArray(children) ? children : [children]).map((child) =>
        typeof child === 'string' || typeof child === 'number' ? { type: 'text', content: child } : child)
    }
    components.add(item)
    return item
  }

  const root = resolve(statements.get('root'))
  const items = Array.isArray(root) ? root : [root]
  if (!items.length || !items.every((item) => components.has(item))) throw new Error('root 必须是组件调用')
  return { items }
}

    /* Generated UI: a ```dsh-ui fence carries {"items":[...]} JSON and renders
       as cards/tables/charts instead of a raw code block. Text nodes only, so
       model output can never inject markup. */

    function uiText(value) {
      if (value === undefined || typeof value === 'object') return ''
      return typeof value === 'string' ? value : String(value)
    }

    function uiList(value, cap, budget) {
      if (!Array.isArray(value)) {
        if (budget && value !== undefined) budget.reason = '组件数据格式不正确'
        return []
      }
      if (budget && value.length > cap) budget.reason = '超出显示上限'
      return value.slice(0, cap)
    }

    function uiNumber(value, fallback) {
      if (typeof value !== 'number' && typeof value !== 'string') return fallback
      const number = Number(value)
      return Number.isFinite(number) ? number : fallback
    }

    function uiTone(value) {
      return value === 'success' || value === 'warn' || value === 'danger' ? value : ''
    }

    function parseUiItems(source) {
      try {
        const value = JSON.parse(source)
        if (Array.isArray(value)) return value
        if (value && Array.isArray(value.items)) return value.items
      } catch (error) {}
      return null
    }

    function uiTable(props, budget) {
      const columns = uiList(props.columns, 8, budget).map(uiText)
      const rows = uiList(props.rows, 60, budget)
      return e('div', { className: 'cgpt-ui-table-wrap' },
        e('table', { className: 'cgpt-ui-table' },
          columns.length > 0
            ? e('thead', null, e('tr', null, columns.map((cell, i) => e('th', { key: i }, cell))))
            : null,
          e('tbody', null, rows.map((row, r) => e('tr', { key: r },
            uiList(row, 8, budget).map((cell, c) => e('td', { key: c }, uiText(cell)))
          )))
        )
      )
    }

    function uiBars(data, unit) {
      const max = data.reduce((peak, item) => Math.max(peak, Math.abs(item.value)), 0) || 1
      return e('div', { className: 'cgpt-ui-bars' }, data.map((item, i) =>
        e('div', { key: i, className: 'cgpt-ui-bar-row' },
          e('span', { className: 'cgpt-ui-bar-label' }, item.label),
          e('div', { className: 'cgpt-ui-bar-track' },
            e('div', {
              className: 'cgpt-ui-bar-fill',
              style: { width: (Math.abs(item.value) / max * 100).toFixed(1) + '%' },
            })
          ),
          e('span', { className: 'cgpt-ui-bar-value' }, uiText(item.value) + unit)
        )
      ))
    }

    function uiLine(data) {
      const width = 320
      const height = 96
      const pad = 8
      const values = data.map((item) => item.value)
      const max = Math.max.apply(null, values.concat([1]))
      const min = Math.min.apply(null, values.concat([0]))
      const span = max - min || 1
      const points = data.map((item, i) => {
        const x = data.length === 1 ? width / 2 : pad + (i / (data.length - 1)) * (width - pad * 2)
        const y = height - pad - ((item.value - min) / span) * (height - pad * 2)
        return [x, y]
      })
      return e('div', { className: 'cgpt-ui-chart-body' },
        e('svg', {
          className: 'cgpt-ui-svg',
          viewBox: '0 0 ' + width + ' ' + height,
          preserveAspectRatio: 'none',
          width: '100%',
          height: '120',
          'aria-hidden': 'true',
        },
          e('polyline', {
            className: 'cgpt-ui-path',
            points: points.map((point) => point[0].toFixed(1) + ',' + point[1].toFixed(1)).join(' '),
          }),
          points.map((point, i) => e('circle', { key: i, cx: point[0], cy: point[1], r: 2.5 }))
        ),
        e('div', { className: 'cgpt-ui-axis' }, data.map((item, i) => e('span', { key: i }, item.label)))
      )
    }

    function uiDonut(data) {
      const total = data.reduce((sum, item) => sum + Math.max(0, item.value), 0) || 1
      let offset = 25
      const arcs = data.map((item, i) => {
        const share = Math.max(0, item.value) / total * 100
        const arc = e('circle', {
          key: i,
          cx: 21,
          cy: 21,
          r: 15.9155,
          strokeDasharray: share + ' ' + (100 - share),
          strokeDashoffset: offset,
          className: 'cgpt-ui-arc cgpt-ui-arc-' + (i % 4),
        })
        offset -= share
        return arc
      })
      return e('div', { className: 'cgpt-ui-chart-body cgpt-ui-donut' },
        e('svg', { viewBox: '0 0 42 42', width: '128', height: '128', 'aria-hidden': 'true' }, arcs),
        e('div', { className: 'cgpt-ui-legend' }, data.map((item, i) =>
          e('div', { key: i, className: 'cgpt-ui-legend-row' },
            e('span', { className: 'cgpt-ui-legend-dot cgpt-ui-arc-' + (i % 4) }),
            e('span', { className: 'cgpt-ui-legend-label' }, item.label),
            e('span', { className: 'cgpt-ui-legend-value' }, uiText(item.value) + ' · ' +
              Math.round(Math.max(0, item.value) / total * 100) + '%')
          )
        ))
      )
    }

    function UiChart(props) {
      const item = props.item
      const unit = uiText(item.unit)
      const data = props.data.map((row) => ({
        label: uiText(row && row.label),
        value: uiNumber(row && row.value, 0),
      }))
      const kind = item.kind === 'line' || item.kind === 'donut' ? item.kind : 'bars'
      const [view, setView] = React.useState('chart')
      const head = e('div', { className: 'cgpt-ui-chart-head' },
        e('span', { className: 'cgpt-ui-card-title' }, uiText(item.title)),
        e('div', { className: 'cgpt-ui-tabs' },
          e('button', {
            type: 'button',
            className: cx('cgpt-ui-tab', view === 'chart' && 'is-active'),
            'aria-pressed': view === 'chart',
            onClick: () => setView('chart'),
          }, '图表'),
          e('button', {
            type: 'button',
            className: cx('cgpt-ui-tab', view === 'table' && 'is-active'),
            'aria-pressed': view === 'table',
            onClick: () => setView('table'),
          }, '数据')
        )
      )
      const body = view === 'table'
        ? uiTable({ columns: ['项目', '数值' + unit], rows: data.map((row) => [row.label, row.value]) })
        : kind === 'line' ? uiLine(data) : kind === 'donut' ? uiDonut(data) : uiBars(data, unit)
      return e('div', { className: 'cgpt-ui-card cgpt-ui-chart' }, head, body)
    }

    const DraftContext = React.createContext(null)

    function UiChoices({ label, options }) {
      const name = React.useId()
      return e('fieldset', { className: 'cgpt-ui-choices' }, e('legend', null, label),
        options.map((option, i) => e('label', { key: i },
          e('input', { type: 'radio', name, value: option, 'data-cgpt-field': label }), option)))
    }

    function draftRevision(state) {
      return state?.phase === 'plain' && state.draft === '' && state.attachmentIds?.length === 0
        ? state.draftRev : null
    }

    function UiDraft({ content, blocked }) {
      const host = React.useContext(DraftContext)
      const actions = host?.inputActions
      const rev = host?.useInput?.(draftRevision)
      const [review, setReview] = React.useState(null)
      const [notice, setNotice] = React.useState('')
      const cancel = () => { setReview(null); setNotice('') }
      const preview = (event) => {
        const button = event.target.closest('[data-cgpt-draft]')
        if (!button) return
        cancel()
        if (blocked || !actions?.captureInsertion || !actions.insertText || !host.sessionId) {
          setNotice('卡片不完整或此会话不支持回填。')
          return
        }
        if (!Number.isInteger(rev)) { setNotice('请先清空草稿和附件，并等待输入区可用。'); return }
        const span = actions.captureInsertion()
        if (span.draftRev !== rev) { setNotice('草稿已变化，请重试。'); return }
        const lines = ['卡片回复：' + button.dataset.cgptDraft]
        for (const field of event.currentTarget.querySelectorAll('[data-cgpt-field]')) {
          if (field.type === 'radio' && !field.checked) continue
          if (field.value.trim()) lines.push(field.dataset.cgptField + '：' + field.value)
        }
        const text = lines.join('\n')
        if (text.length > 4096) { setNotice('回复超过 4096 字，请缩短后重试。'); return }
        setReview({ text, span, actions, sessionId: host.sessionId })
      }
      const confirm = () => {
        const ok = actions === review.actions && host.sessionId === review.sessionId &&
          rev === review.span.draftRev && actions.insertText(review.text, review.span)
        setReview(null)
        setNotice(ok ? '已回填到输入区，尚未发送。' : '草稿或会话已变化，未写入。')
      }
      return e('div', { className: 'cgpt-ui', onClick: preview, onChange: cancel }, content,
        review ? e('div', { className: 'cgpt-ui-card cgpt-ui-review', role: 'group', 'aria-label': '回填预览' },
          e('strong', null, '回填到当前会话草稿？不会自动发送。'),
          e('pre', null, review.text),
          e('div', null,
            e('button', { type: 'button', className: 'cgpt-ui-action', onClick: confirm }, '确认回填'),
            e('button', { type: 'button', className: 'cgpt-ui-action', onClick: cancel }, '取消'))) : null,
        e('div', { role: 'status' }, notice))
    }

    function renderUiItem(item, key, depth, budget) {
      if (!item || typeof item !== 'object' || depth > 8 || budget.left <= 0) {
        budget.reason = depth > 8 || budget.left <= 0 ? '超出显示上限' : '组件数据格式不正确'
        return null
      }
      budget.left--
      if (item.unsupported) budget.reason = '包含不支持的组件'
      const tone = uiTone(item.tone)
      switch (item.type) {
        case 'callout':
          return e('div', { key, className: cx('cgpt-ui-callout', tone && 'cgpt-ui-tone-' + tone) }, uiText(item.content))
        case 'stat':
          return e('div', { key, className: cx('cgpt-ui-stat', tone && 'cgpt-ui-tone-' + tone) },
            e('div', { className: 'cgpt-ui-stat-value' }, uiText(item.value)),
            e('div', { className: 'cgpt-ui-stat-label' }, uiText(item.label)),
            item.delta ? e('div', { className: 'cgpt-ui-stat-delta' }, uiText(item.delta)) : null
          )
        case 'stats':
          return e('div', { key, className: 'cgpt-ui-stats' },
            uiList(item.items, 6, budget).map((stat, i) =>
              renderUiItem({ ...(stat || {}), type: 'stat' }, key + '-' + i, depth + 1, budget))
          )
        case 'chart':
          return e(UiChart, { key, item, data: uiList(item.data, 12, budget) })
        case 'table':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            uiTable(item, budget)
          )
        case 'steps':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            e('ol', { className: 'cgpt-ui-steps' }, uiList(item.steps, 8, budget).map((step, i) => {
              const entry = step && typeof step === 'object' ? step : { title: step }
              /* steps carry done/active/todo/failed, the tone classes success/danger. */
              const stepTone = entry.state === 'done' ? 'success' : entry.state === 'failed' ? 'danger' : ''
              return e('li', { key: i, className: cx('cgpt-ui-step', stepTone && 'cgpt-ui-tone-' + stepTone) },
                e('span', { className: 'cgpt-ui-step-index' }, String(i + 1)),
                e('div', { className: 'cgpt-ui-step-body' },
                  e('div', { className: 'cgpt-ui-step-title' }, uiText(entry.title)),
                  entry.desc ? e('div', { className: 'cgpt-ui-step-desc' }, uiText(entry.desc)) : null
                )
              )
            }))
          )
        case 'progress':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            uiList(item.items, 6, budget).map((row, i) => {
              const value = uiNumber(row && row.value, 0)
              /* An explicitly non-positive max is invalid input, not "unspecified": never fabricate a 100. */
              const given = uiNumber(row && row.max, NaN)
              const max = Number.isFinite(given) ? Math.max(0, given) : 100
              const pct = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0
              const barTone = uiTone(row && row.tone)
              return e('div', { key: i, className: 'cgpt-ui-progress' },
                e('div', { className: 'cgpt-ui-progress-head' },
                  e('span', null, uiText(row && row.label)),
                  e('span', { className: 'cgpt-ui-progress-value' }, max > 0 ? uiText(value) + ' / ' + uiText(max) : uiText(value))
                ),
                max > 0 ? e('div', { className: 'cgpt-ui-progress-track' },
                  e('div', {
                    className: cx('cgpt-ui-progress-fill', barTone && 'cgpt-ui-tone-' + barTone),
                    style: { width: pct.toFixed(1) + '%' },
                  })
                ) : null
              )
            })
          )
        case 'tags':
          return e('div', { key, className: 'cgpt-ui-tags' }, uiList(item.items, 12, budget).map((tag, i) => {
            const entry = tag && typeof tag === 'object' ? tag : { label: tag }
            const tagTone = uiTone(entry.tone)
            return e('span', { key: i, className: cx('cgpt-ui-tag', tagTone && 'cgpt-ui-tone-' + tagTone) }, uiText(entry.label))
          }))
        case 'keyvalue':
          return e('div', { key, className: 'cgpt-ui-card cgpt-ui-kv' }, uiList(item.pairs, 12, budget).map((pair, i) =>
            e('div', { key: i, className: 'cgpt-ui-kv-row' },
              e('span', { className: 'cgpt-ui-kv-key' }, uiText(pair && pair.label)),
              e('span', { className: 'cgpt-ui-kv-value' }, uiText(pair && pair.value))
            )
          ))
        case 'collapse':
          return e('details', { key, className: 'cgpt-ui-card cgpt-ui-collapse' },
            e('summary', null, uiText(item.title) || '展开详情'),
            uiList(item.items, 24, budget).map((child, i) => renderUiItem(child, key + '-' + i, depth + 1, budget)))
        case 'input':
        case 'select':
        case 'choices':
        case 'button': {
          if (budget.draftAllowed === false) return null
          const label = uiText(item.label).trim()
          if (!label || label.length > 120 || (item.type === 'button' && item.action !== 'draft')) {
            budget.reason = '不支持的操作或无效标签'
            return null
          }
          if (budget.pending) return null
          if (item.type === 'button') {
            budget.draft = true
            return e('button', { key, type: 'button', className: 'cgpt-ui-action', 'data-cgpt-draft': label }, label)
          }
          const field = { 'data-cgpt-field': label, className: 'cgpt-ui-field' }
          if (item.type === 'input') return e('label', { key }, label,
            e('input', { ...field, type: 'text', autoComplete: 'off', maxLength: 1024, placeholder: uiText(item.placeholder) }))
          const options = uiList(item.options, 24, budget).map((o) => uiText(o?.label ?? o).trim())
          if (!options.length || options.some((o) => !o || o.length > 120)) {
            budget.reason = '选项格式不正确'
            return null
          }
          if (item.type === 'choices') return e(UiChoices, { key, label, options })
          return e('label', { key }, label, e('select', field, e('option', { value: '' }, '请选择'),
            options.map((o, i) => e('option', { key: i, value: o }, o))))
        }
        case 'text':
          return e('div', { key, className: 'cgpt-ui-text' }, uiText(item.content))
        case 'card':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            uiList(item.items, 24, budget).map((child, i) => renderUiItem(child, key + '-' + i, depth + 1, budget))
          )
        case 'row':
        case 'col':
        case 'grid': {
          const cols = Math.min(4, Math.max(1, uiNumber(item.cols, 2)))
          const layout = item.type === 'grid' ? 'cgpt-ui-grid cgpt-ui-grid-' + cols : 'cgpt-ui-' + item.type
          return e('div', { key, className: layout },
            uiList(item.items, 24, budget).map((child, i) => renderUiItem(child, key + '-' + i, depth + 1, budget))
          )
        }
        default:
          budget.reason = '包含不支持的组件'
          return null
      }
    }

    function UiOriginal({ source, reason }) {
      const [open, setOpen] = React.useState(false)
      return e('details', { className: 'cgpt-ui-pending', onToggle: (event) => setOpen(event.currentTarget.open) },
        e('summary', null, reason + ' · 查看完整原文'),
        open ? e('pre', null, source) : null)
    }

    function renderUiItems(items, source, pendingReason, settings) {
      const budget = { left: 200, reason: '', pending: !!pendingReason, draftAllowed: !settings || settings.draft !== false }
      const children = uiList(items, 24, budget).map((item, i) => renderUiItem(item, 'ui-' + i, 0, budget))
      const reason = pendingReason || budget.reason
      if (reason) children.push(e(UiOriginal, { key: 'original', source, reason }))
      if (budget.draft) return e(UiDraft, { key: source, content: children, blocked: !!reason })
      return e('div', { className: 'cgpt-ui', key: budget.pending ? 'preview' : source }, children)
    }

    function toolName(root) {
      if (!root) return ''
      const direct = root.name || (root.tool && root.tool.name) || ''
      return typeof direct === 'string' ? direct : ''
    }

    /**
     * ToolResultNode.args is a lazy PartialArguments view, not a JSON string.
     * Read it during render (values cannot be cached outside the view) and fall
     * back to raw arguments for preparing calls.
     */
    function argsObject(args) {
      if (!args || typeof args !== 'object') return null
      if (args.object && typeof args.object === 'object') return args.object
      if (typeof args.keys !== 'function') return null
      let keys
      try { keys = args.keys() } catch (error) { return null }
      if (!Array.isArray(keys) || keys.length === 0) return null
      const out = {}
      for (const key of keys) {
        let value
        try {
          if (typeof args.text === 'function') value = args.text(key)
          if (value === undefined && typeof args.value === 'function') value = args.value(key)
        } catch (error) {
          continue
        }
        if (value !== undefined) out[key] = value
      }
      return Object.keys(out).length > 0 ? out : null
    }

    function toolArgsRaw(root) {
      if (!root) return ''
      if (typeof root.argsRaw === 'string') return root.argsRaw
      if (root.tool && typeof root.tool.argsRaw === 'string') return root.tool.argsRaw
      if (root.arguments && typeof root.arguments === 'string') return root.arguments
      const object = argsObject(root.args)
      if (object) return prettyJson(JSON.stringify(object))
      return ''
    }

    function errorText(error) {
      if (typeof error === 'string') return error
      if (!error || typeof error !== 'object') return ''
      return error.reason || error.message || error.code || error.name || ''
    }

    /** preparing | running | done | error, derived from the block shape. */
    function toolStatus(root) {
      if (!root) return 'preparing'
      if (!('kind' in root)) return root.phase === 'preparing' ? 'preparing' : 'running'
      return root.isError ? 'error' : 'done'
    }

    function toolResultText(root) {
      if (!root || !('kind' in root)) return ''
      const failure = root.isError ? errorText(root.error) : ''
      const text = textOf(root.content)
      if (failure) return text ? failure + '\n\n' + text : failure
      if (text) return text
      const images = attachmentCount(root.content)
      return images > 0 ? '[' + images + ' 个附件结果]' : ''
    }

    function toolDuration(root) {
      if (!root) return ''
      const call = Number.isFinite(root.callTime) ? root.callTime : null
      const done = Number.isFinite(root.time) ? root.time : null
      if (call == null || done == null || done < call) return ''
      const ms = done - call
      if (ms < 1000) return ms + 'ms'
      if (ms < 60000) return (ms / 1000).toFixed(1) + 's'
      return Math.round(ms / 60000) + 'm'
    }

    const STATUS_LABEL = { preparing: '准备', running: '运行中', done: '完成', error: '失败' }

    function ToolCall(props) {
      const tool = props.tool || null
      const depth = props.depth || 0
      const copy = props.copy !== false
      const status = toolStatus(tool)
      const fullName = toolName(tool) || '工具'
      const name = toolDisplayName(fullName)
      const args = toolArgsRaw(tool)
      const result = toolResultText(tool)
      const duration = toolDuration(tool)
      const [open, setOpen] = React.useState(status === 'error')
      const { copied, onCopy } = useHostCopy(result)
      React.useEffect(() => { if (status === 'error') setOpen(true) }, [status])
      const hasBody = Boolean(args || result)
      const subCalls = tool && Array.isArray(tool.subCalls) ? tool.subCalls : []

      return e('div', {
        className: cx('cgpt-tool', 'cgpt-tool-' + status, depth > 0 && 'cgpt-tool-nested'),
        'data-status': status,
      },
        e('button', {
          type: 'button',
          className: 'cgpt-tool-head',
          onClick: () => { if (hasBody) setOpen(!open) },
          'aria-expanded': open,
          title: fullName,
        },
          e('span', { className: 'cgpt-tool-dot' }),
          e('span', { className: 'cgpt-tool-name' }, name),
          e('span', { className: 'cgpt-tool-arg' }, args ? compact(args, 96) : status === 'running' ? '等待参数…' : ''),
          e('span', { className: 'cgpt-tool-state' }, STATUS_LABEL[status] || status),
          duration ? e('span', { className: 'cgpt-tool-time' }, duration) : null,
          hasBody ? e('span', { className: cx('cgpt-tool-chevron', open && 'is-open') }, '›') : null
        ),
        open && hasBody ? e('div', { className: 'cgpt-tool-body' },
          args ? e('div', { className: 'cgpt-tool-section' },
            e('div', { className: 'cgpt-tool-label' }, '参数'),
            e('pre', { className: 'cgpt-tool-pre' }, args)
          ) : null,
          result ? e('div', { className: 'cgpt-tool-section' },
            e('div', { className: 'cgpt-tool-label-row' },
              e('span', { className: 'cgpt-tool-label' }, status === 'error' ? '错误' : '结果'),
              copy ? e('button', { type: 'button', className: 'cgpt-link-btn', onClick: onCopy }, copied ? '已复制' : '复制') : null
            ),
            e('pre', { className: cx('cgpt-tool-pre', status === 'error' && 'cgpt-tool-pre-error') }, truncate(result, 6000))
          ) : null,
          subCalls.length > 0 && depth < 2 ? e('div', { className: 'cgpt-tool-subs' },
            subCalls.map((sub, i) => e(ToolCall, { key: 'sub-' + i, tool: sub, depth: depth + 1, copy }))
          ) : null
        ) : null
      )
    }

    function CopyAction(props) {
      const text = typeof props.text === 'string' ? props.text : ''
      const { copied, onCopy } = useHostCopy(text)
      return e('button', {
        type: 'button',
        className: cx('cgpt-copy', props.className),
        onClick: onCopy,
        disabled: !text,
        title: props.title || '复制',
      }, copied ? '已复制' : (props.label || '复制'))
    }

    function Avatar(props) {
      const user = props.role === 'user'
      return e('div', { className: cx('cgpt-avatar', user && 'cgpt-avatar-user') }, user ? '你' : 'AI')
    }

    function markItem(item) {
      item.live = Boolean(item.running || item.pending)
      if (item.kind === 'assistant') {
        for (const part of item.parts) {
          if (part.type === 'tool') {
            const status = toolStatus(part.tool)
            if (status !== 'done' && status !== 'error') item.live = true
          }
        }
      }
      return item
    }

    /* Rebuilt snapshots may clone finished tools. Only compare plain results;
       nested calls and lazy argument readers must still render on a new identity. */
    function sameTool(a, b) {
      if (a === b) return true
      return a?.kind === 'tool-result' && b?.kind === a.kind && !a.subCalls?.length && !b.subCalls?.length &&
        typeof a.argsRaw === 'string' && a.argsRaw === b.argsRaw && a.isError === b.isError &&
        a.callTime === b.callTime && a.time === b.time && toolName(a) === toolName(b) &&
        toolResultText(a) === toolResultText(b)
    }

    /* Compare actual content, not lengths or hashes. Tool payloads may be lazy;
       do not read their arguments during comparison. */
    function sameMessage(prev, next) {
      if (!prev || !next || prev.variant !== next.variant || prev.settings !== next.settings) return false
      const a = prev.item
      const b = next.item
      if (!a || !b || a.live || b.live || a.key !== b.key || a.kind !== b.kind || a.time !== b.time) return false
      if (a.kind !== 'assistant') {
        return a.role === b.role && a.attachments === b.attachments && a.text === b.text &&
          a.message === b.message && a.code === b.code && a.summary === b.summary
      }
      if (a.turn !== b.turn || a.interrupted !== b.interrupted || a.closed !== b.closed ||
          a.usage?.totalTokens !== b.usage?.totalTokens || a.usage?.outputTokens !== b.usage?.outputTokens ||
          a.usage?.uncachedInputTokens !== b.usage?.uncachedInputTokens) return false
      return a.parts.length === b.parts.length && a.parts.every((part, i) => {
        const other = b.parts[i]
        return part.type === other.type && part.text === other.text && part.key === other.key && sameTool(part.tool, other.tool)
      })
    }

    function UserMessage(props) {
      const item = props.item
      const variant = props.variant
      const copy = !props.settings || props.settings.copy !== false
      return e('article', { className: cx('cgpt-msg', 'cgpt-msg-user', 'cgpt-msg-' + variant) },
        variant === 'C' ? e(Avatar, { role: 'user' }) : null,
        e('div', { className: 'cgpt-msg-main' },
          e('div', { className: 'cgpt-user-bubble' },
            item.role === 'steering' ? e('div', { className: 'cgpt-steering-tag' }, '补充') : null,
            e('div', { className: 'cgpt-user-text' }, item.text),
            item.attachments > 0 ? e('div', { className: 'cgpt-attach' }, item.attachments + ' 个附件') : null
          ),
          e('div', { className: 'cgpt-msg-foot' },
            e('span', { className: 'cgpt-msg-time' }, fmtTime(item.time)),
            copy ? e(CopyAction, { text: item.text, label: '复制' }) : null
          )
        )
      )
    }

    function ReasoningBlock(props) {
      const text = props.text || ''
      const [open, setOpen] = React.useState(false)
      return e('div', { className: 'cgpt-reason' },
        e('button', {
          type: 'button',
          className: 'cgpt-reason-head',
          onClick: () => setOpen(!open),
          'aria-expanded': open,
        },
          e('span', { className: cx('cgpt-reason-dot', props.streaming && 'is-live') }),
          e('span', null, props.streaming ? '正在思考…' : '思考过程'),
          e('span', { className: 'cgpt-reason-count' }, fmtCount(text.length) + ' 字'),
          e('span', { className: cx('cgpt-reason-chevron', open && 'is-open') }, '›')
        ),
        open ? e('div', { className: 'cgpt-reason-body' }, e(Markdown, { text, streaming: props.streaming, settings: props.settings })) : null
      )
    }

    function ThinkingRow(props) {
      const label = props.label || '思考中'
      return e('div', { className: 'cgpt-thinking' },
        e('span', { className: 'cgpt-thinking-dots' }, e('i'), e('i'), e('i')),
        e('span', null, label)
      )
    }

    function assistantStatus(item) {
      if (item.pending) return '思考中'
      if (item.running) return '生成中'
      if (item.interrupted) return '已中断'
      return '已完成'
    }

    function usageTitle(usage) {
      if (!usage) return ''
      const parts = []
      if (Number.isFinite(usage.uncachedInputTokens)) parts.push('输入 ' + fmtCount(usage.uncachedInputTokens))
      if (Number.isFinite(usage.outputTokens)) parts.push('输出 ' + fmtCount(usage.outputTokens))
      return parts.join(' / ')
    }

    function AssistantMessage(props) {
      const item = props.item
      const variant = props.variant
      const settings = props.settings
      const streaming = Boolean(item.running && !item.closed)
      const showTools = !settings || settings.tools !== false
      const showReasoning = !settings || settings.reasoning !== false
      const showUsage = !settings || settings.usage !== false
      const showCopy = !settings || settings.copy !== false
      const text = assistantText(item)
      let lastText = -1
      item.parts.forEach((part, index) => { if (part.type === 'text') lastText = index })
      const isPending = item.pending || (item.parts.length === 0 && streaming)

      const body = []
      item.parts.forEach((part, index) => {
        if (part.type === 'reasoning') {
          if (showReasoning) body.push(e(ReasoningBlock, { key: 'r' + index, text: part.text, streaming: streaming && index === item.parts.length - 1, settings }))
        } else if (part.type === 'text') {
          body.push(e('div', { key: 't' + index, className: 'cgpt-prose' },
            e(Markdown, { text: part.text, streaming: streaming && index === lastText, settings }),
            streaming && index === lastText ? e('span', { className: 'cgpt-cursor', 'aria-hidden': 'true' }) : null
          ))
        } else if (part.type === 'tool') {
          if (showTools) body.push(e(ToolCall, { key: part.key || 'tool' + index, tool: part.tool, copy: showCopy }))
        }
      })

      /* A closed empty turn (tail-only) shows its chip and usage instead of a spinner. */
      if (isPending) body.push(e(ThinkingRow, { key: 'thinking', label: '思考中' }))
      else if (body.length === 0 && !item.closed) body.push(e(ThinkingRow, { key: 'thinking', label: '正在生成' }))

      return e('article', { className: cx('cgpt-msg', 'cgpt-msg-assistant', 'cgpt-msg-' + variant) },
        variant === 'C' ? e(Avatar, { role: 'assistant' }) : null,
        e('div', { className: 'cgpt-msg-main' },
          variant === 'C' ? e('div', { className: 'cgpt-msg-head' },
            e('span', { className: 'cgpt-msg-author' }, '助手'),
            e('span', { className: cx('cgpt-chip', streaming && 'is-live', item.interrupted && 'is-warn') }, assistantStatus(item)),
            item.turn != null ? e('span', { className: 'cgpt-msg-turn' }, '#' + item.turn) : null
          ) : null,
          variant === 'B' ? e('div', { className: 'cgpt-terminal-prefix', 'aria-hidden': 'true' }, '›') : null,
          e('div', { className: 'cgpt-msg-body' }, body),
          item.interrupted ? e('div', { className: 'cgpt-interrupted' }, '生成被中断') : null,
          e('div', { className: 'cgpt-msg-foot' },
            e('span', { className: 'cgpt-msg-time' }, fmtTime(item.time)),
            streaming ? e('span', { className: 'cgpt-live-label' }, e('i'), '生成中') : null,
            showUsage && item.usage && Number.isFinite(item.usage.totalTokens) ? e('span', {
              className: 'cgpt-usage',
              title: usageTitle(item.usage),
            }, fmtCount(item.usage.totalTokens) + ' tokens') : null,
            showCopy && text ? e(CopyAction, { text, label: '复制' }) : null
          )
        )
      )
    }

    function SystemNote(props) {
      const item = props.item
      if (item.kind === 'error') {
        return e('div', { className: 'cgpt-system cgpt-system-error', role: 'alert' },
          e('div', { className: 'cgpt-system-title' }, '本轮失败'),
          e('div', { className: 'cgpt-system-text' }, item.message),
          item.code ? e('div', { className: 'cgpt-system-code' }, item.code) : null
        )
      }
      if (item.summary) {
        return e('details', { className: 'cgpt-system cgpt-system-compaction' },
          e('summary', null, item.text),
          e('pre', { className: 'cgpt-system-summary' }, truncate(item.summary, 4000))
        )
      }
      return e('div', { className: 'cgpt-system' }, e('span', null, item.text))
    }

    /* Settled rows keep their DOM: a 300-turn thread must not re-render 300
       message subtrees for one streamed token. */
    const MemoUserMessage = React.memo(UserMessage, sameMessage)
    const MemoAssistantMessage = React.memo(AssistantMessage, sameMessage)
    const MemoSystemNote = React.memo(SystemNote, sameMessage)

    const HOST_VERSION = hostVersion()

    const VARIANTS = [
      { id: 'A', name: 'ChatGPT', hint: '原生对话' },
      { id: 'B', name: '终端', hint: '高密度' },
      { id: 'C', name: '工作台', hint: '卡片化' },
    ]

    /* DOM budget: long sessions keep only the newest rows mounted; older rows
       stay one click away instead of costing layout on every token. */
    const ROW_WINDOW = 80
    const ROW_CHUNK = 200

    function isVariant(value) {
      return value === 'A' || value === 'B' || value === 'C'
    }

    function readVariant() {
      if (typeof window === 'undefined') return 'A'
      try {
        const param = new URLSearchParams(window.location.search).get('cgpt')
        if (param && isVariant(param.toUpperCase())) return param.toUpperCase()
        const stored = window.sessionStorage.getItem('cgpt-stream-variant')
        if (stored && isVariant(stored)) return stored
      } catch (error) {}
      return 'A'
    }

    function writeVariant(variant) {
      if (typeof window === 'undefined') return
      try { window.sessionStorage.setItem('cgpt-stream-variant', variant) } catch (error) {}
      try {
        const url = new URL(window.location.href)
        url.searchParams.set('cgpt', variant)
        window.history.replaceState(window.history.state, '', url.toString())
      } catch (error) {}
    }

    function findScrollParent(element) {
      if (!element || typeof window === 'undefined') return null
      let node = element.parentElement
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node)
        if (style && /(auto|scroll)/.test(style.overflowY)) return node
        node = node.parentElement
      }
      return document.scrollingElement || null
    }

    function EmptyState(props) {
      const variant = props.variant
      if (variant === 'B') {
        return e('div', { className: 'cgpt-empty cgpt-empty-B' },
          e('div', { className: 'cgpt-empty-line' }, e('span', { className: 'cgpt-empty-prompt' }, '$ '), 'dsh-cgpt-stream --ready'),
          e('div', { className: 'cgpt-empty-line cgpt-empty-dim' }, '› 等待输入…'),
          e('div', { className: 'cgpt-empty-line cgpt-empty-dim' }, '读取当前会话事件流，确认后可回填原生输入区。')
        )
      }
      if (variant === 'C') {
        return e('div', { className: 'cgpt-empty cgpt-empty-C' },
          e('div', { className: 'cgpt-empty-card' },
            e('div', { className: 'cgpt-empty-kicker' }, 'CONVERSATION WORKSPACE'),
            e('h2', { className: 'cgpt-empty-title' }, '开始一段对话'),
            e('p', { className: 'cgpt-empty-text' }, '这个视图把当前会话渲染成卡片式流。工具调用、推理过程和 token 用量都会留在对应轮次里。'),
            e('div', { className: 'cgpt-empty-tags' },
              e('span', { className: 'cgpt-chip' }, '流式'),
              e('span', { className: 'cgpt-chip' }, '工具可见'),
              e('span', { className: 'cgpt-chip' }, '确认回填')
            )
          )
        )
      }
      return e('div', { className: 'cgpt-empty cgpt-empty-A' },
        e('div', { className: 'cgpt-empty-mark' }, 'AI'),
        e('h2', { className: 'cgpt-empty-title' }, '有什么可以帮你？'),
        e('p', { className: 'cgpt-empty-text' }, '在下方输入框发送消息，这里会实时显示回答、思考过程和工具调用。')
      )
    }

    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error, info) {
        if (typeof console !== 'undefined') console.error('[dsh-cgpt-stream] render failed', error, info)
      }
      render() {
        if (this.state.error) {
          return e('div', { className: 'cgpt-crash', role: 'alert' },
            e('div', { className: 'cgpt-crash-title' }, '流式对话视图渲染失败'),
            e('pre', { className: 'cgpt-crash-text' }, describeError(this.state.error)),
            e('button', { type: 'button', className: 'cgpt-crash-btn', onClick: () => { window.location.reload() } }, '重新加载')
          )
        }
        return this.props.children
      }
    }

    const selectSnapshot = (snapshot) => snapshot

    function StreamView(props) {
      const snapshot = props.useChat(selectSnapshot)
      const [variant, setVariant] = React.useState(readVariant)
      const [showJump, setShowJump] = React.useState(false)
      const rootRef = React.useRef(null)
      const threadRef = React.useRef(null)
      const scrollParentRef = React.useRef(null)
      const nearBottomRef = React.useRef(true)
      const userIntentRef = React.useRef(false)
      const userCountRef = React.useRef(-1)
      const projectionRef = React.useRef(null)
      if (!projectionRef.current) projectionRef.current = {}
      const prependRef = React.useRef(null)
      const [visibleCount, setVisibleCount] = React.useState(ROW_WINDOW)
      const [showSettings, setShowSettings] = React.useState(false)
      const settings = React.useMemo(() => props.settings ? normalizeSettings(props.settings) : DEFAULT_SETTINGS, [props.settings])
      const settingsState = props.settingsState || {
        settings, phase: 'unavailable', supported: false, writable: false, ns: null, revision: null, pending: false, error: '',
      }
      const items = React.useMemo(() => withPending(buildItems(snapshot, projectionRef.current), snapshot), [snapshot])
      const hiddenCount = settings.windowing === false ? 0 : Math.max(0, items.length - visibleCount)
      const rows = hiddenCount ? items.slice(hiddenCount) : items

      React.useEffect(() => { writeVariant(variant) }, [variant])

      React.useLayoutEffect(() => {
        const parent = findScrollParent(rootRef.current)
        scrollParentRef.current = parent
        if (!parent) return
        let queued = false
        let intentTimer = null
        const readPosition = () => {
          queued = false
          const distance = parent.scrollHeight - parent.scrollTop - parent.clientHeight
          if (distance < 80) {
            nearBottomRef.current = true
            setShowJump(false)
          } else if (userIntentRef.current) {
            nearBottomRef.current = false
            setShowJump(true)
          }
        }
        const onScroll = () => {
          if (queued) return
          queued = true
          if (typeof window !== 'undefined' && window.requestAnimationFrame) window.requestAnimationFrame(readPosition)
          else readPosition()
        }
        // Only an explicit scroll gesture may detach the view from the bottom;
        // content growth and the host's scroll anchoring must not.
        const onIntent = () => {
          userIntentRef.current = true
          if (intentTimer) clearTimeout(intentTimer)
          intentTimer = setTimeout(() => { userIntentRef.current = false }, 180)
        }
        nearBottomRef.current = true
        parent.scrollTop = parent.scrollHeight
        if (typeof window !== 'undefined' && window.requestAnimationFrame) {
          window.requestAnimationFrame(() => {
            if (nearBottomRef.current) parent.scrollTop = parent.scrollHeight
          })
        }
        parent.addEventListener('scroll', onScroll, { passive: true })
        parent.addEventListener('wheel', onIntent, { passive: true })
        parent.addEventListener('touchmove', onIntent, { passive: true })
        parent.addEventListener('pointerdown', onIntent, { passive: true })
        parent.addEventListener('keydown', onIntent)
        let observer = null
        if (typeof ResizeObserver !== 'undefined' && threadRef.current) {
          observer = new ResizeObserver(() => {
            if (nearBottomRef.current) parent.scrollTop = parent.scrollHeight
          })
          observer.observe(threadRef.current)
        }
        return () => {
          parent.removeEventListener('scroll', onScroll)
          parent.removeEventListener('wheel', onIntent)
          parent.removeEventListener('touchmove', onIntent)
          parent.removeEventListener('pointerdown', onIntent)
          parent.removeEventListener('keydown', onIntent)
          if (intentTimer) clearTimeout(intentTimer)
          if (observer) observer.disconnect()
        }
      }, [])

      React.useLayoutEffect(() => {
        const parent = scrollParentRef.current
        if (!parent) return
        const users = items.reduce((count, item) => count + (item.kind === 'user' ? 1 : 0), 0)
        if (users > userCountRef.current) nearBottomRef.current = true
        userCountRef.current = users
        if (nearBottomRef.current) parent.scrollTop = parent.scrollHeight
      }, [snapshot, items])

      React.useLayoutEffect(() => {
        const saved = prependRef.current
        if (!saved) return
        prependRef.current = null
        const parent = scrollParentRef.current
        if (parent) parent.scrollTop = saved.top + (parent.scrollHeight - saved.height)
      }, [visibleCount])

      const jumpToBottom = () => {
        const parent = scrollParentRef.current
        nearBottomRef.current = true
        setShowJump(false)
        if (!parent) return
        try { parent.scrollTo({ top: parent.scrollHeight, behavior: 'smooth' }) } catch (error) { parent.scrollTop = parent.scrollHeight }
      }

      const showEarlier = () => {
        const parent = scrollParentRef.current
        prependRef.current = parent ? { top: parent.scrollTop, height: parent.scrollHeight } : null
        setVisibleCount((count) => count + ROW_CHUNK)
      }

      const children = []
      if (hiddenCount) {
        children.push(e('div', { key: 'earlier', className: 'cgpt-more' },
          e('button', { type: 'button', className: 'cgpt-more-btn', onClick: showEarlier }, '加载更早的 ' + hiddenCount + ' 条消息')
        ))
      }
      for (const item of rows) {
        if (item.kind === 'user') children.push(e(MemoUserMessage, { key: item.key, item, variant, settings }))
        else if (item.kind === 'assistant') children.push(e(MemoAssistantMessage, { key: item.key, item, variant, settings }))
        else children.push(e(MemoSystemNote, { key: item.key, item }))
      }

      return e('div', { className: cx('cgpt-root', 'cgpt-v-' + variant), ref: rootRef },
        e('div', { className: 'cgpt-proto', role: 'banner' },
          e('div', { className: 'cgpt-proto-brand' },
            e('span', { className: 'cgpt-proto-dot' }),
            e('span', { className: 'cgpt-proto-name' }, 'dsh-cgpt-stream'),
            e('span', { className: 'cgpt-proto-badge' }, '原型')
          ),
          e('div', { className: 'cgpt-proto-switch', role: 'group', 'aria-label': '切换对话样式' },
            VARIANTS.map((entry) => e('button', {
              key: entry.id,
              type: 'button',
              className: cx('cgpt-proto-btn', variant === entry.id && 'is-active'),
              'aria-pressed': variant === entry.id,
              onClick: () => setVariant(entry.id),
              title: entry.hint,
            }, e('b', null, entry.id), e('span', null, entry.name)))
          ),
          e('button', {
            type: 'button',
            className: cx('cgpt-proto-gear', showSettings && 'is-active'),
            'aria-label': '视图设置',
            'aria-expanded': showSettings,
            'aria-controls': 'cgpt-settings-panel',
            title: '视图设置',
            onClick: () => setShowSettings(!showSettings),
          }, '⚙'),
          e('span', { className: 'cgpt-proto-meta' }, (HOST_VERSION ? 'DSH ' + HOST_VERSION + ' · ' : '') + '原生输入区'),
          showSettings ? e(SettingsPanel, {
            state: { ...settingsState, settings },
            variant,
            onVariant: setVariant,
            onToggle: (key, value) => { if (typeof props.onToggleSetting === 'function') props.onToggleSetting(key, value) },
            onClose: () => setShowSettings(false),
          }) : null
        ),
        e('div', { className: 'cgpt-stage' },
          e('main', { className: 'cgpt-thread', ref: threadRef, 'aria-label': '对话记录' },
            items.length === 0 ? e(EmptyState, { variant }) : children
          )
        ),
        showJump ? e('div', { className: 'cgpt-jump' },
          e('button', { type: 'button', className: 'cgpt-jump-btn', onClick: jumpToBottom }, '回到底部 ↓')
        ) : null
      )
    }

    let hostRemote = null

    function RootView(props) {
      const { sessionId, useInput, inputActions } = props
      const draft = React.useMemo(() => ({ sessionId, useInput, inputActions }), [sessionId, useInput, inputActions])
      const storeRef = React.useRef(null)
      if (!storeRef.current) storeRef.current = createSettingsStore(hostRemote)
      const store = storeRef.current
      const [, bump] = React.useState(0)
      React.useEffect(() => {
        let alive = true
        const unsubscribe = store.subscribe(() => { if (alive) bump((value) => value + 1) })
        store.load()
        return () => { alive = false; unsubscribe() }
      }, [])
      const settingsState = store.getState()
      return e(ErrorBoundary, { key: sessionId },
        e(DraftContext.Provider, { value: draft },
          e(StreamView, {
            ...props,
            settings: settingsState.settings,
            settingsState,
            onToggleSetting: (key, value) => { store.toggle(key, value) },
          })))
    }

    function apply(ctx) {
      hostRemote = ctx && ctx.remote ? ctx.remote : null
      installStyles()
      if (ctx && typeof ctx.effect === 'function') {
        ctx.effect(() => () => {
          if (typeof document === 'undefined') return
          const tag = document.querySelector('style[data-dsh-cgpt-stream="' + STYLE_KEY + '"]')
          if (tag) tag.remove()
        })
      }
      ctx.slots.inject('conversation.view', () => ctx.slots.register({
        name: 'conversation.view',
        id: 'cgpt-stream',
        order: -10,
        label: () => '流式对话',
      }, RootView))
    }

    exports.apply = apply
    exports.inject = ['slots', 'remote', 'remote.settings']
    exports.__test = { buildItems, withPending, assistantText, toolStatus, toolDisplayName, toolArgsRaw, toolResultText, splitUiFences, MarkdownBody, openuiProgram, draftRevision, StreamView, markItem, sameMessage, UserMessage, AssistantMessage, SystemNote, RootView, SettingsPanel, createSettingsStore, readSettings, writeSettings, normalizeSettings, DEFAULT_SETTINGS, SETTING_DEFS }
    module.exports = exports
    return module.exports
  },
})