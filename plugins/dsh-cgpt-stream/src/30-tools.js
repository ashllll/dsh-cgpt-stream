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

    function toolResultDone(root) {
      if (!root || !('kind' in root)) return false
      if (root.isError) return true
      return root.content != null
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
      const status = toolStatus(tool)
      const fullName = toolName(tool) || '工具'
      const name = toolDisplayName(fullName)
      const args = toolArgsRaw(tool)
      const result = toolResultText(tool)
      const duration = toolDuration(tool)
      const [open, setOpen] = React.useState(status === 'error')
      const [copied, setCopied] = React.useState(false)
      const timer = React.useRef(null)
      React.useEffect(() => { if (status === 'error') setOpen(true) }, [status])
      React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
      const onCopy = () => {
        writeClipboard(result).then(() => {
          setCopied(true)
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => setCopied(false), 1600)
        }).catch(() => {})
      }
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
              e('button', { type: 'button', className: 'cgpt-link-btn', onClick: onCopy }, copied ? '已复制' : '复制')
            ),
            e('pre', { className: cx('cgpt-tool-pre', status === 'error' && 'cgpt-tool-pre-error') }, truncate(result, 6000))
          ) : null,
          subCalls.length > 0 && depth < 2 ? e('div', { className: 'cgpt-tool-subs' },
            subCalls.map((sub, i) => e(ToolCall, { key: 'sub-' + i, tool: sub, depth: depth + 1 }))
          ) : null
        ) : null
      )
    }
