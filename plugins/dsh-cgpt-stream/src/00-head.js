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

    function safeUrl(href) {
      if (typeof href !== 'string') return null
      const value = href.trim()
      if (/^https?:\/\//i.test(value) || /^mailto:/i.test(value)) return value
      return null
    }

    /** Clipboard with a legacy fallback; the prototype must work on plain http too. */
    async function writeClipboard(text) {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text)
        return
      }
      if (typeof document === 'undefined') throw new Error('clipboard unavailable')
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand && document.execCommand('copy')
      area.remove()
      if (!ok) throw new Error('clipboard refused')
    }

    /** Clipboard copy with a short `copied` flag; shared by every copy button. */
    function useCopy() {
      const [copied, setCopied] = React.useState(false)
      const timer = React.useRef(null)
      React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
      const copy = (text) => {
        if (!text) return
        writeClipboard(text).then(() => {
          setCopied(true)
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 1600)
        }).catch(() => {})
      }
      return [copied, copy]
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
