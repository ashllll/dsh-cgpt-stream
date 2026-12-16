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
      const openui = /^\/openui\s+([\s\S]*)$/.exec(item.text)
      const display = openui ? openui[1] : item.text
      const copy = !props.settings || props.settings.copy !== false
      return e('article', { className: cx('cgpt-msg', 'cgpt-msg-user', 'cgpt-msg-' + variant) },
        variant === 'C' ? e(Avatar, { role: 'user' }) : null,
        e('div', { className: 'cgpt-msg-main' },
          e('div', { className: 'cgpt-user-bubble' },
            item.role === 'steering' ? e('div', { className: 'cgpt-steering-tag' }, '补充') : null,
            openui ? e('div', { className: 'cgpt-user-command' }, 'OpenUI') : null,
            e('div', { className: 'cgpt-user-text' }, display),
            item.attachments > 0 ? e('div', { className: 'cgpt-attach' }, item.attachments + ' 个附件') : null
          ),
          e('div', { className: 'cgpt-msg-foot' },
            e('span', { className: 'cgpt-msg-time' }, fmtTime(item.time)),
            copy ? e(CopyAction, { text: display, label: '复制' }) : null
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
        open ? e('div', { className: 'cgpt-reason-body' }, e(Markdown, { text, streaming: props.streaming, settings: props.settings, inputActions: props.inputActions })) : null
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
          if (showReasoning) body.push(e(ReasoningBlock, { key: 'r' + index, text: part.text, streaming: streaming && index === item.parts.length - 1, settings, inputActions: props.inputActions }))
        } else if (part.type === 'text') {
          body.push(e('div', { key: 't' + index, className: 'cgpt-prose' },
            e(Markdown, { text: part.text, streaming: streaming && index === lastText, settings, inputActions: props.inputActions }),
            streaming && index === lastText ? e('span', { className: 'cgpt-cursor', 'aria-hidden': 'true' }) : null
          ))
        } else if (part.type === 'tool') {
          if (showTools) {
            const source = openuiSource(part.tool)
            if (source) body.push(e(OpenUIAnswer, { key: 'ui' + index, source, inputActions: props.inputActions }))
            else body.push(e(ToolCall, { key: part.key || 'tool' + index, tool: part.tool, copy: showCopy }))
          }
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
