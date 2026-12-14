    /* Markdown belongs to the host: MarkdownText is the same renderer the native
       transcript uses (GFM, KaTeX, footnotes, code toolbars, URL sanitizing,
       incremental streaming parse). This file only splits out ```dsh-ui fences,
       which the host cannot know about, and passes every other line through. */

    const UI_FENCE_OPEN = /^\s*```dsh-ui(?:\s+.*)?$/
    const FENCE_ANY = /^\s*```/
    const FENCE_CLOSE = /^\s*```\s*$/

    /** Split assistant text into plain markdown and dsh-ui card segments. */
    function splitUiFences(source) {
      const lines = String(source == null ? '' : source).replace(/\r\n?/g, '\n').split('\n')
      const parts = []
      let text = []
      let index = 0
      let inFence = false
      while (index < lines.length) {
        const line = lines[index]
        if (!inFence && UI_FENCE_OPEN.test(line)) {
          if (text.length > 0) { parts.push({ kind: 'md', text: text.join('\n') }); text = [] }
          const body = []
          index++
          /* An unterminated fence is mid-stream: keep the body as a pending card. */
          while (index < lines.length && !FENCE_CLOSE.test(lines[index])) body.push(lines[index++])
          if (index < lines.length) index++
          parts.push({ kind: 'ui', source: body.join('\n') })
          continue
        }
        /* A ```dsh-ui line quoted inside another code fence is documentation,
           not a card: track ordinary fences so those stay markdown. */
        if (FENCE_ANY.test(line)) {
          if (!inFence) inFence = true
          else if (FENCE_CLOSE.test(line)) inFence = false
        }
        text.push(line)
        index++
      }
      if (text.length > 0) parts.push({ kind: 'md', text: text.join('\n') })
      return parts
    }

    function MarkdownBody(props) {
      const parts = React.useMemo(() => splitUiFences(props.text), [props.text])
      return parts.map((part, index) => part.kind === 'ui'
        ? renderUiFence(part.source, 'ui-' + index)
        : e(HOST_MARKDOWN, {
          key: 'md-' + index,
          text: part.text,
          streaming: Boolean(props.streaming),
          labels: MD_LABELS,
        }))
    }

    /* Memoized: settled messages keep the same text and must not re-render. */
    const Markdown = React.memo(function Markdown(props) {
      return e('div', { className: cx('cgpt-md', props.className) },
        e(MarkdownBody, { text: props.text, streaming: props.streaming }))
    })
