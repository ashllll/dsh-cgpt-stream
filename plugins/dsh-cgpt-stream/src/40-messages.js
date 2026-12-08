    function CopyAction(props) {
      const text = typeof props.text === 'string' ? props.text : ''
      const [copied, setCopied] = React.useState(false)
      const timer = React.useRef(null)
      React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
      const onCopy = () => {
        if (!text) return
        writeClipboard(text).then(() => {
          setCopied(true)
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 1600)
        }).catch(() => {})
      }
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

    function UserMessage(props) {
      const item = props.item
      const variant = props.variant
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
            e(CopyAction, { text: item.text, label: '复制' })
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
        open ? e('div', { className: 'cgpt-reason-body' }, e(Markdown, { text })) : null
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
      const streaming = Boolean(item.running && !item.closed)
      const text = assistantText(item)
      let lastText = -1
      item.parts.forEach((part, index) => { if (part.type === 'text') lastText = index })
      const isPending = item.pending || (item.parts.length === 0 && streaming)

      const body = []
      item.parts.forEach((part, index) => {
        if (part.type === 'reasoning') {
          body.push(e(ReasoningBlock, { key: 'r' + index, text: part.text, streaming: streaming && index === item.parts.length - 1 }))
        } else if (part.type === 'text') {
          body.push(e('div', { key: 't' + index, className: 'cgpt-prose' },
            e(Markdown, { text: part.text }),
            streaming && index === lastText ? e('span', { className: 'cgpt-cursor', 'aria-hidden': 'true' }) : null
          ))
        } else if (part.type === 'tool') {
          body.push(e(ToolCall, { key: part.key || 'tool' + index, tool: part.tool }))
        }
      })

      if (body.length === 0) body.push(e(ThinkingRow, { key: 'thinking', label: item.pending ? '思考中' : '正在生成' }))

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
            item.usage && Number.isFinite(item.usage.totalTokens) ? e('span', {
              className: 'cgpt-usage',
              title: usageTitle(item.usage),
            }, fmtCount(item.usage.totalTokens) + ' tokens') : null,
            text ? e(CopyAction, { text, label: '复制' }) : null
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
