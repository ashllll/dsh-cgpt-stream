    /* Markdown belongs to the host: MarkdownText is the same renderer the native
       transcript uses (GFM, KaTeX, footnotes, code toolbars, URL sanitizing,
       incremental streaming parse). This file only splits out generated-UI fences
       the host cannot know about: ```dsh-ui carries JSON cards, ```openui carries
       OpenUI Lang (rendered by 45-openui.js). Every other line passes through. */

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

    const UiFence = React.memo(function UiFence({ lang, source, pending, streaming, settings, inputActions }) {
      /* OpenUI Lang renders through the official runtime (45-openui.js). An unclosed
         fence previews progressively while the model streams, then never marks data
         complete: closed fences disable the streaming state in the renderer. */
      if (lang === 'openui') {
        if (pending) {
          if (!streaming) return e('div', { className: 'cgpt-ui-pending' },
            e('div', null, 'OpenUI 内容未完整'),
            e('details', null, e('summary', null, '原始代码'), e('pre', null, source)))
          return e(OpenUIAnswer, { source, inputActions, streaming: true })
        }
        return e(OpenUIAnswer, { source, inputActions })
      }
      const items = parseUiItems(pending ? previewPrefix(source, lang) : source)
      if (!items) return e('div', { className: 'cgpt-ui-pending' },
        e('div', null, '组件数据不完整'),
        e('details', null, e('summary', null, '原始代码'), e('pre', null, source)))
      return renderUiItems(items, source, pending ? '组件数据不完整' : '', settings)
    })

    function MarkdownBody(props) {
      const settings = props.settings || DEFAULT_SETTINGS
      const parts = React.useMemo(() => splitUiFences(props.text, props.settings), [props.text, props.settings])
      return parts.map((part, index) => part.kind === 'ui'
        ? e(UiFence, { key: 'ui-' + index, lang: part.lang, source: part.source, pending: part.pending, streaming: Boolean(props.streaming), settings, inputActions: props.inputActions })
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
        e(MarkdownBody, { text: props.text, streaming: props.streaming, settings: props.settings, inputActions: props.inputActions }))
    })
