window.__ModuleLoader__.load({
  id: 'dsh-cgpt-stream',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const e = React.createElement
    const CSS = __CGPT_CSS__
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
