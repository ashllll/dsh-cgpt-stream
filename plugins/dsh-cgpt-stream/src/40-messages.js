    function CopyAction(props) {
      const text = typeof props.text === 'string' ? props.text : ''
      const { copied, onCopy } = HOST_UI.useClipboardCopy(text)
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

    /** FNV-1a: a content fingerprint for the memo, so an equal-length rewrite never slips through. */
    function fingerprint(text) {
      let hash = 0x811c9dc5
      for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i)
        hash = Math.imul(hash, 0x01000193)
      }
      return hash >>> 0
    }

    function markItem(item) {
      let live = false
      let sig = ''
      if (item.kind === 'user') {
        sig = 'u:' + (item.text ? item.text.length : 0) + ':' + (item.attachments || 0) + ':' + String(item.time)
      } else if (item.kind === 'assistant') {
        live = Boolean(item.running || item.pending)
        sig = 'a:' + String(item.turn) + ':' + String(item.time) + ':' + (item.running ? 1 : 0) + (item.interrupted ? 1 : 0) + (item.closed ? 1 : 0) + (item.pending ? 1 : 0) + ':' + item.parts.length
        const usage = item.usage
        if (usage) sig += ':u' + (usage.totalTokens || 0) + '/' + (usage.uncachedInputTokens || 0)
        for (const part of item.parts) {
          if (part.type === 'tool') {
            const tool = part.tool
            const status = toolStatus(tool)
            if (status !== 'done' && status !== 'error') live = true
            const content = tool && 'kind' in tool && Array.isArray(tool.content) ? tool.content.length : 0
            const subs = tool && Array.isArray(tool.subCalls) ? tool.subCalls.length : 0
            sig += '|t' + status + content + 's' + subs
          } else {
            sig += '|' + part.type + (part.text ? part.text.length + ':' + fingerprint(part.text) : 0)
          }
        }
      } else {
        /* Notes are rare, so their short fields go in whole: an equal-length
           rewrite (3/10 -> 4/10) used to compare equal and freeze the row. */
        sig = 'n:' + (item.text || '') + '|' + (item.message || '') + '|' + (item.code || '') + '|' + (item.summary ? item.summary.length : 0)
      }
      item.sig = sig
      item.live = live
      return item
    }

    /** React.memo comparator for one row: only a live row or a new fingerprint re-renders. */
    function sameMessage(prev, next) {
      if (prev === next) return true
      if (!prev || !next) return false
      if (prev.variant !== next.variant) return false
      const a = prev.item
      const b = next.item
      if (!a || !b) return a === b
      if (b.live) return false
      return a.key === b.key && a.sig === b.sig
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
        open ? e('div', { className: 'cgpt-reason-body' }, e(Markdown, { text, streaming: props.streaming })) : null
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
            e(Markdown, { text: part.text, streaming: streaming && index === lastText }),
            streaming && index === lastText ? e('span', { className: 'cgpt-cursor', 'aria-hidden': 'true' }) : null
          ))
        } else if (part.type === 'tool') {
          body.push(e(ToolCall, { key: part.key || 'tool' + index, tool: part.tool }))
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

    /* Settled rows keep their DOM: a 300-turn thread must not re-render 300
       message subtrees for one streamed token. */
    const MemoUserMessage = React.memo(UserMessage, sameMessage)
    const MemoAssistantMessage = React.memo(AssistantMessage, sameMessage)
    const MemoSystemNote = React.memo(SystemNote, sameMessage)
