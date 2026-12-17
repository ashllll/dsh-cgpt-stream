    /* OpenUI runtime is bundled below and loaded only when an answer exists. */
    let openuiRuntime = null
    let openuiStylesInstalled = false

    function getOpenUI() {
      if (openuiRuntime) return openuiRuntime
      const runtimeModule = { exports: {} }
      ;(function (module, exports, require) {
    __OPENUI_RUNTIME__
      })(runtimeModule, runtimeModule.exports, require)
      openuiRuntime = runtimeModule.exports
      return openuiRuntime
    }

    function installOpenUIStyles() {
      if (openuiStylesInstalled || typeof document === 'undefined') return
      // A prior module instance may have left the same tag (HMR/reload).
      if (document.querySelector('style[data-plugin="dsh-cgpt-stream-openui"]')) {
        openuiStylesInstalled = true
        return
      }
      const runtime = getOpenUI()
      const tag = document.createElement('style')
      tag.dataset.plugin = 'dsh-cgpt-stream-openui'
      tag.textContent = runtime.styles
      document.head.appendChild(tag)
      openuiStylesInstalled = true
    }

    function removeOpenUIStyles() {
      if (typeof document === 'undefined') return
      for (const tag of document.querySelectorAll('style[data-plugin="dsh-cgpt-stream-openui"]')) tag.remove()
      openuiStylesInstalled = false
    }

    function openuiToolName(tool) {
      if (!tool) return ''
      return toolName(tool) || toolName(tool.call) || ''
    }

    /** The saved OpenUI Lang of a successful `openui_generate` result. */
    function openuiSource(tool) {
      if (!tool || tool.kind !== 'tool-result' || tool.isError) return ''
      if (openuiToolName(tool) !== 'openui_generate') return ''
      if (typeof tool.content === 'string') return tool.content.trim()
      if (!Array.isArray(tool.content)) return ''
      const texts = tool.content.filter(part => part && part.type === 'text' && typeof part.text === 'string' && part.text.trim())
      return texts.length === 1 ? texts[0].text.trim() : ''
    }

    /** Find successful `openui_generate` results owned by one completed turn. */
    function openuiResultsForTurn(nodes, turnNumber, bounds) {
      const all = [...(nodes || [])]
      const inTurn = (node, block) => node?.location?.turn?.turn === turnNumber ||
        (Number.isFinite(bounds?.startSeq) && Number.isFinite(bounds?.endSeq) &&
          Number.isFinite(block?.seq) && block.seq >= bounds.startSeq && block.seq <= bounds.endSeq)
      const callIds = new Set()
      for (const node of all) {
        if (node?.kind !== 'assistant-step' || !inTurn(node, { seq: node.anchorSeq })) continue
        for (const block of node.data?.blocks || []) {
          if (block?.kind === 'tool-call' && block.name === 'openui_generate') callIds.add(block.callId)
        }
      }
      const results = []
      const seen = new Set()
      for (const node of all) {
        if (node?.kind !== 'tool-call') continue
        const pending = [node.data?.root]
        while (pending.length) {
          const block = pending.shift()
          if (!block) continue
          if (block.kind === 'tool-result' && !block.isError && inTurn(node, block) &&
            ((block.call?.name || block.name) === 'openui_generate' || callIds.has(block.callId))) {
            const source = openuiSource(block)
            if (source && !seen.has(block.callId)) {
              results.push({ id: block.callId, text: source })
              seen.add(block.callId)
            }
          }
          if (Array.isArray(block.subCalls)) pending.push(...block.subCalls)
        }
      }
      return results
    }

    function composerEditor() {
      if (typeof document === 'undefined') return null
      return document.querySelector('[data-composer-input][contenteditable="true"]')
    }

    function focusComposer() {
      const editor = composerEditor()
      if (!editor) return false
      editor.focus({ preventScroll: true })
      return true
    }

    /** Put an OpenUI action into the composer instead of sending it silently. */
    function insertOpenUIFollowUp(inputActions, prompt) {
      const question = String(prompt || '').trim()
      if (!question || !inputActions || typeof inputActions.setDraft !== 'function') return false
      // shortcut: rc.5 setDraft takes a string and drops inline reference chips; 0.2.3's object signature needs a version branch.
      const draft = (composerEditor()?.textContent || '').trim()
      const text = draft ? `/openui ${question}\n${draft}` : `/openui ${question}`
      try {
        inputActions.setDraft(text)
        focusComposer()
        return true
      } catch (error) {
        return false
      }
    }

    function jsonLine(label, value) {
      if (value === undefined || value === null) return ''
      try {
        const text = JSON.stringify(value)
        if (!text || text === '{}' || text === '[]') return ''
        return label + (text.length > 2000 ? text.slice(0, 1999) + '…' : text)
      } catch (error) {
        return ''
      }
    }

    function handleOpenUIAction(event, inputActions) {
      if (!event || typeof event !== 'object') return
      const params = event.params && typeof event.params === 'object' ? event.params : {}
      if (event.type === 'open_url') {
        const url = params.url
        if (typeof url === 'string' && /^https?:\/\//i.test(url.trim())) {
          window.open(url.trim(), '_blank', 'noopener,noreferrer')
        }
        return
      }
      const message = typeof params.message === 'string' ? params.message : event.humanFriendlyMessage
      const lines = [
        typeof message === 'string' ? message.trim() : '',
        jsonLine('表单值：', event.formState),
        jsonLine('上下文：', params.context),
      ].filter(Boolean)
      if (lines.length > 0) insertOpenUIFollowUp(inputActions, lines.join('\n\n'))
    }

    const OpenUICard = React.memo(function OpenUICard(props) {
      const source = typeof props.source === 'string' ? props.source : ''
      const streaming = Boolean(props.streaming)
      const { copied, onCopy } = useHostCopy(source)
      let runtime = null
      let loadError = ''
      try {
        runtime = getOpenUI()
        installOpenUIStyles()
      } catch (error) {
        loadError = describeError(error)
      }
      if (!source) return null
      return e('section', {
        className: cx('cgpt-openui', streaming && 'is-streaming'),
        'data-openui-answer': 'true',
        ...(streaming ? { 'data-openui-streaming': 'true' } : {}),
      },
        e('div', { className: 'cgpt-openui-head' },
          e('span', { className: 'cgpt-openui-mark' }, 'OpenUI'),
          e('span', { className: 'cgpt-openui-label' }, streaming ? '正在生成交互界面…' : '交互界面'),
          streaming ? null : e('button', { type: 'button', className: 'cgpt-openui-copy', onClick: onCopy }, copied ? '已复制' : '复制源码')
        ),
        e('div', { className: 'cgpt-openui-body' },
          runtime
            ? e(runtime.Renderer, {
                response: source,
                library: runtime.library,
                isStreaming: streaming,
                onAction: event => handleOpenUIAction(event, props.inputActions),
              })
            : e('pre', { className: 'cgpt-openui-error', role: 'alert' }, 'OpenUI 渲染器加载失败：' + loadError)
        )
      )
    }, (prev, next) => prev.source === next.source && prev.streaming === next.streaming && prev.inputActions === next.inputActions)

    class OpenUIErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error, info) {
        if (typeof console !== 'undefined') console.error('[dsh-cgpt-stream] OpenUI render failed', error, info)
      }
      render() {
        if (this.state.error) {
          return e('div', { className: 'cgpt-openui-error', role: 'alert' },
            'OpenUI 界面渲染失败：' + describeError(this.state.error))
        }
        return this.props.children
      }
    }

    function OpenUIAnswer(props) {
      return e(OpenUIErrorBoundary, null, e(OpenUICard, { source: props.source, inputActions: props.inputActions, streaming: props.streaming }))
    }

    /** Main-chat fence layer for ```openui / ```openui-lang (conversation.chat.markdown.fence HOC). */
    function OpenUIFenceLayer(props) {
      const source = typeof props.code === 'string' ? props.code : ''
      if (!source.trim()) return props.children ?? null
      return e(OpenUIAnswer, { source, inputActions: props.inputActions, streaming: Boolean(props.streaming) })
    }

    function OpenUITurnAnswers(props) {
      const results = props.results || []
      return e('div', { className: 'cgpt-openui-turn' }, results.map(result =>
        e(OpenUIAnswer, { key: result.id, source: result.text, inputActions: props.inputActions })
      ))
    }

    /** Main-chat turn tail: render saved OpenUI answers after the turn. */
    function OpenUITurnTail(props) {
      // shortcut: each turn scans the whole node store on updates; use turnDataSource for long sessions.
      const nodes = props.useChat(snapshot => snapshot.nodes)
      const bounds = {
        startSeq: props.turn?.start?.seq,
        endSeq: props.seq,
      }
      const results = React.useMemo(
        () => openuiResultsForTurn(nodes.values(), props.turn?.turn, bounds),
        [nodes, props.turn?.turn, bounds.startSeq, bounds.endSeq]
      )
      if (results.length === 0) return null
      return e(OpenUITurnAnswers, { results, inputActions: props.inputActions })
    }

    /** Compact the raw tool row; the generated interface is the visible result. */
    function OpenUIToolStatus(props) {
      if (props.phase === 'result' && !props.block?.isError) return null
      const failed = props.phase === 'result' && Boolean(props.block?.isError)
      return e('span', {
        className: cx('cgpt-openui-status', failed && 'is-error'),
        role: failed ? 'alert' : 'status',
      }, failed ? 'OpenUI 生成失败' : '正在生成界面…')
    }
