    const TICK = String.fromCharCode(96)
    const FENCE_RE = new RegExp('^\\s*' + TICK + TICK + TICK + '(\\S*)\\s*$')
    const HEADING_RE = /^(#{1,6})\s+(.*)$/
    const HR_RE = /^\s*([-*_])(\s*\1){2,}\s*$/
    const UL_RE = /^\s*([-*+])\s+(.*)$/
    const OL_RE = /^\s*(\d+)[.)]\s+(.*)$/
    const QUOTE_RE = /^\s*>\s?(.*)$/
    const LINK_RE = /^\[([^\]]+)\]\(([^)\s]+)\)$/
    const INLINE_RE = new RegExp(
      TICK + '([^' + TICK + ']+)' + TICK +
      '|\\*\\*([^*]+)\\*\\*' +
      '|__([^_]+)__' +
      '|\\*([^*\\n]+)\\*' +
      '|_([^_\\n]+)_' +
      '|\\[([^\\]]+)\\]\\(([^)\\s]+)\\)' +
      '|~~([^~]+)~~', 'g'
    )

    function isTableStart(lines, index) {
      const line = lines[index]
      if (!line || line.indexOf('|') < 0) return false
      const next = lines[index + 1]
      if (!next || next.indexOf('|') < 0 || next.indexOf('-') < 0) return false
      return /^\s*\|?[\s:|-]+\|[\s:|-]*\s*$/.test(next)
    }

    function startsBlock(lines, index) {
      const line = lines[index]
      if (line == null) return false
      return FENCE_RE.test(line) ||
        HEADING_RE.test(line) ||
        QUOTE_RE.test(line) ||
        UL_RE.test(line) ||
        OL_RE.test(line) ||
        HR_RE.test(line) ||
        isTableStart(lines, index)
    }

    const WORD_RE = /[\p{L}\p{N}]/u

    /**
     * CommonMark does not read underscores inside a word as emphasis:
     * snake_case_name and my__init__ stay literal. Asterisks are unaffected.
     */
    function underscoreRunsFree(value, match) {
      const before = match.index > 0 ? value.charAt(match.index - 1) : ''
      const end = match.index + match[0].length
      const after = end < value.length ? value.charAt(end) : ''
      return !WORD_RE.test(before) && !WORD_RE.test(after)
    }

    /**
     * Inline markdown -> React children. Plain text only, no innerHTML, so model
     * output can never inject markup. Links are limited to http(s)/mailto.
     */
    function renderInline(text, prefix, depth) {
      const value = typeof text === 'string' ? text : ''
      const out = []
      let last = 0
      let count = 0
      /* Local instance: nested emphasis calls must not rewind the outer cursor. */
      const pattern = new RegExp(INLINE_RE.source, 'g')
      let match = pattern.exec(value)
      while (match) {
        if (match.index > last) out.push(value.slice(last, match.index))
        const key = prefix + '-i' + count++
        if (match[1] != null) {
          out.push(e('code', { key, className: 'cgpt-inline-code' }, match[1]))
        } else if (match[2] != null || match[3] != null) {
          const inner = match[2] != null ? match[2] : match[3]
          if (match[3] != null && !underscoreRunsFree(value, match)) out.push(match[0])
          else out.push(e('strong', { key }, depth < 3 ? renderInline(inner, key, depth + 1) : inner))
        } else if (match[4] != null || match[5] != null) {
          const inner = match[4] != null ? match[4] : match[5]
          if (match[5] != null && !underscoreRunsFree(value, match)) out.push(match[0])
          else out.push(e('em', { key }, depth < 3 ? renderInline(inner, key, depth + 1) : inner))
        } else if (match[6] != null) {
          const href = safeUrl(match[7])
          if (href) out.push(e('a', { key, href, target: '_blank', rel: 'noreferrer noopener' }, match[6]))
          else out.push(match[6])
        } else if (match[8] != null) {
          out.push(e('del', { key }, match[8]))
        }
        last = match.index + match[0].length
        match = pattern.exec(value)
      }
      if (last < value.length) out.push(value.slice(last))
      return out
    }

    function splitRow(line) {
      let value = line.trim()
      if (value.charAt(0) === '|') value = value.slice(1)
      if (value.charAt(value.length - 1) === '|') value = value.slice(0, -1)
      return value.split('|').map((cell) => cell.trim())
    }

    function CodeBlock(props) {
      const code = typeof props.code === 'string' ? props.code : ''
      const [copied, setCopied] = React.useState(false)
      const timer = React.useRef(null)
      React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
      const onCopy = () => {
        writeClipboard(code).then(() => {
          setCopied(true)
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 1600)
        }).catch(() => {})
      }
      return e('div', { className: 'cgpt-code' },
        e('div', { className: 'cgpt-code-bar' },
          e('span', { className: 'cgpt-code-lang' }, props.lang || 'text'),
          e('button', {
            type: 'button',
            className: 'cgpt-code-copy',
            onClick: onCopy,
            title: '复制代码',
          }, copied ? '已复制' : '复制')
        ),
        e('pre', { className: 'cgpt-code-pre' }, e('code', null, code))
      )
    }

    function renderTable(lines, start) {
      const header = splitRow(lines[start])
      const rows = []
      let index = start + 2
      while (index < lines.length && lines[index].trim() !== '' && lines[index].indexOf('|') >= 0) {
        rows.push(splitRow(lines[index]))
        index++
      }
      const children = [
        e('thead', { key: 'thead' }, e('tr', null, header.map((cell, i) =>
          e('th', { key: 'h' + i }, renderInline(cell, 'th' + i, 0))
        ))),
        e('tbody', { key: 'tbody' }, rows.map((row, r) =>
          e('tr', { key: 'r' + r }, row.map((cell, c) =>
            e('td', { key: 'c' + c }, renderInline(cell, 'r' + r + 'c' + c, 0))
          ))
        )),
      ]
      return { node: e('div', { className: 'cgpt-table-wrap', key: 'table-' + start }, e('table', { className: 'cgpt-table' }, children)), next: index }
    }

    /** Line-oriented block parser: enough GFM for chat answers, no raw HTML. */
    function renderBlocks(text) {
      const source = typeof text === 'string' ? text : ''
      const lines = source.replace(/\r\n?/g, '\n').split('\n')
      const out = []
      let index = 0
      let count = 0

      while (index < lines.length) {
        const line = lines[index]
        if (line.trim() === '') { index++; continue }

        const fence = FENCE_RE.exec(line)
        if (fence) {
          const lang = fence[1] || ''
          const code = []
          index++
          while (index < lines.length && !FENCE_RE.test(lines[index])) {
            code.push(lines[index])
            index++
          }
          if (index < lines.length) index++
          out.push(e(CodeBlock, { key: 'code-' + count++, code: code.join('\n'), lang }))
          continue
        }

        const heading = HEADING_RE.exec(line)
        if (heading) {
          const level = Math.min(6, heading[1].length)
          out.push(e('h' + level, { key: 'h-' + count++, className: 'cgpt-h cgpt-h' + level }, renderInline(heading[2].replace(/\s+#+\s*$/, ''), 'h' + count, 0)))
          index++
          continue
        }

        if (HR_RE.test(line)) {
          out.push(e('hr', { key: 'hr-' + count++, className: 'cgpt-hr' }))
          index++
          continue
        }

        if (QUOTE_RE.test(line)) {
          const quoteLines = []
          while (index < lines.length && QUOTE_RE.test(lines[index])) {
            quoteLines.push(QUOTE_RE.exec(lines[index])[1])
            index++
          }
          out.push(e('blockquote', { key: 'quote-' + count++, className: 'cgpt-quote' },
            quoteLines.map((item, i) => e('p', { key: 'p' + i }, renderInline(item, 'quote' + i, 0)))
          ))
          continue
        }

        if (isTableStart(lines, index)) {
          const table = renderTable(lines, index)
          out.push(table.node)
          index = table.next
          continue
        }

        if (UL_RE.test(line) || OL_RE.test(line)) {
          const ordered = OL_RE.test(line)
          const items = []
          while (index < lines.length && (ordered ? OL_RE.test(lines[index]) : UL_RE.test(lines[index]))) {
            const item = ordered ? OL_RE.exec(lines[index])[2] : UL_RE.exec(lines[index])[2]
            items.push(item)
            index++
          }
          out.push(e(ordered ? 'ol' : 'ul', { key: 'list-' + count++, className: 'cgpt-list' },
            items.map((item, i) => e('li', { key: 'li' + i }, renderInline(item, 'li' + i, 0)))
          ))
          continue
        }

        const paragraph = [line]
        index++
        while (index < lines.length && lines[index].trim() !== '' && !startsBlock(lines, index)) {
          paragraph.push(lines[index])
          index++
        }
        out.push(e('p', { key: 'p-' + count++, className: 'cgpt-p' }, renderInline(paragraph.join(' '), 'p' + count, 0)))
      }

      return out
    }

    function Markdown(props) {
      return e('div', { className: cx('cgpt-md', props.className) }, renderBlocks(props.text))
    }
