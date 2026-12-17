    const HOST_VERSION = hostVersion()

    const VARIANTS = [
      { id: 'A', name: 'ChatGPT', hint: '原生对话' },
      { id: 'B', name: '终端', hint: '高密度' },
      { id: 'C', name: '工作台', hint: '卡片化' },
    ]

    /* DOM budget: long sessions keep only the newest rows mounted; older rows
       stay one click away instead of costing layout on every token. */
    const ROW_WINDOW = 80
    const ROW_CHUNK = 200

    function isVariant(value) {
      return value === 'A' || value === 'B' || value === 'C'
    }

    function readVariant() {
      if (typeof window === 'undefined') return 'A'
      try {
        const param = new URLSearchParams(window.location.search).get('cgpt')
        if (param && isVariant(param.toUpperCase())) return param.toUpperCase()
        const stored = window.sessionStorage.getItem('cgpt-stream-variant')
        if (stored && isVariant(stored)) return stored
      } catch (error) {}
      return 'A'
    }

    function writeVariant(variant) {
      if (typeof window === 'undefined') return
      try { window.sessionStorage.setItem('cgpt-stream-variant', variant) } catch (error) {}
      try {
        const url = new URL(window.location.href)
        url.searchParams.set('cgpt', variant)
        window.history.replaceState(window.history.state, '', url.toString())
      } catch (error) {}
    }

    function findScrollParent(element) {
      if (!element || typeof window === 'undefined') return null
      let node = element.parentElement
      while (node && node !== document.body && node !== document.documentElement) {
        const style = window.getComputedStyle(node)
        if (style && /(auto|scroll)/.test(style.overflowY)) return node
        node = node.parentElement
      }
      return document.scrollingElement || null
    }

    function EmptyState(props) {
      const variant = props.variant
      if (variant === 'B') {
        return e('div', { className: 'cgpt-empty cgpt-empty-B' },
          e('div', { className: 'cgpt-empty-line' }, e('span', { className: 'cgpt-empty-prompt' }, '$ '), 'dsh-cgpt-stream --ready'),
          e('div', { className: 'cgpt-empty-line cgpt-empty-dim' }, '› 等待输入…'),
          e('div', { className: 'cgpt-empty-line cgpt-empty-dim' }, '读取当前会话事件流，确认后可回填原生输入区。')
        )
      }
      if (variant === 'C') {
        return e('div', { className: 'cgpt-empty cgpt-empty-C' },
          e('div', { className: 'cgpt-empty-card' },
            e('div', { className: 'cgpt-empty-kicker' }, 'CONVERSATION WORKSPACE'),
            e('h2', { className: 'cgpt-empty-title' }, '开始一段对话'),
            e('p', { className: 'cgpt-empty-text' }, '这个视图把当前会话渲染成卡片式流。工具调用、推理过程和 token 用量都会留在对应轮次里。'),
            e('div', { className: 'cgpt-empty-tags' },
              e('span', { className: 'cgpt-chip' }, '流式'),
              e('span', { className: 'cgpt-chip' }, '工具可见'),
              e('span', { className: 'cgpt-chip' }, '确认回填')
            )
          )
        )
      }
      return e('div', { className: 'cgpt-empty cgpt-empty-A' },
        e('div', { className: 'cgpt-empty-mark' }, 'AI'),
        e('h2', { className: 'cgpt-empty-title' }, '有什么可以帮你？'),
        e('p', { className: 'cgpt-empty-text' }, '在下方输入框发送消息，这里会实时显示回答、思考过程和工具调用。')
      )
    }

    class ErrorBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
      }
      static getDerivedStateFromError(error) {
        return { error }
      }
      componentDidCatch(error, info) {
        if (typeof console !== 'undefined') console.error('[dsh-cgpt-stream] render failed', error, info)
      }
      render() {
        if (this.state.error) {
          return e('div', { className: 'cgpt-crash', role: 'alert' },
            e('div', { className: 'cgpt-crash-title' }, '流式对话视图渲染失败'),
            e('pre', { className: 'cgpt-crash-text' }, describeError(this.state.error)),
            e('button', { type: 'button', className: 'cgpt-crash-btn', onClick: () => { window.location.reload() } }, '重新加载')
          )
        }
        return this.props.children
      }
    }

    const selectSnapshot = (snapshot) => snapshot

    function StreamView(props) {
      const snapshot = props.useChat(selectSnapshot)
      const [variant, setVariant] = React.useState(readVariant)
      const [showJump, setShowJump] = React.useState(false)
      const rootRef = React.useRef(null)
      const threadRef = React.useRef(null)
      const scrollParentRef = React.useRef(null)
      const nearBottomRef = React.useRef(true)
      const userIntentRef = React.useRef(false)
      const userCountRef = React.useRef(-1)
      const projectionRef = React.useRef(null)
      if (!projectionRef.current) projectionRef.current = {}
      const prependRef = React.useRef(null)
      const [visibleCount, setVisibleCount] = React.useState(ROW_WINDOW)
      const [showSettings, setShowSettings] = React.useState(false)
      const settings = React.useMemo(() => props.settings ? normalizeSettings(props.settings) : DEFAULT_SETTINGS, [props.settings])
      const settingsState = props.settingsState || {
        settings, phase: 'unavailable', supported: false, writable: false, ns: null, revision: null, pending: false, error: '',
      }
      const items = React.useMemo(() => withPending(buildItems(snapshot, projectionRef.current), snapshot), [snapshot])
      const hiddenCount = settings.windowing === false ? 0 : Math.max(0, items.length - visibleCount)
      const rows = hiddenCount ? items.slice(hiddenCount) : items

      React.useEffect(() => { writeVariant(variant) }, [variant])

      React.useLayoutEffect(() => {
        const parent = findScrollParent(rootRef.current)
        scrollParentRef.current = parent
        if (!parent) return
        let queued = false
        let intentTimer = null
        const readPosition = () => {
          queued = false
          const distance = parent.scrollHeight - parent.scrollTop - parent.clientHeight
          if (distance < 80) {
            nearBottomRef.current = true
            setShowJump(false)
          } else if (userIntentRef.current) {
            nearBottomRef.current = false
            setShowJump(true)
          }
        }
        const onScroll = () => {
          if (queued) return
          queued = true
          if (typeof window !== 'undefined' && window.requestAnimationFrame) window.requestAnimationFrame(readPosition)
          else readPosition()
        }
        // Only an explicit scroll gesture may detach the view from the bottom;
        // content growth and the host's scroll anchoring must not.
        const onIntent = () => {
          userIntentRef.current = true
          if (intentTimer) clearTimeout(intentTimer)
          intentTimer = setTimeout(() => { userIntentRef.current = false }, 180)
        }
        nearBottomRef.current = true
        parent.scrollTop = parent.scrollHeight
        if (typeof window !== 'undefined' && window.requestAnimationFrame) {
          window.requestAnimationFrame(() => {
            if (nearBottomRef.current) parent.scrollTop = parent.scrollHeight
          })
        }
        parent.addEventListener('scroll', onScroll, { passive: true })
        parent.addEventListener('wheel', onIntent, { passive: true })
        parent.addEventListener('touchmove', onIntent, { passive: true })
        parent.addEventListener('pointerdown', onIntent, { passive: true })
        parent.addEventListener('keydown', onIntent)
        let observer = null
        if (typeof ResizeObserver !== 'undefined' && threadRef.current) {
          observer = new ResizeObserver(() => {
            if (nearBottomRef.current) parent.scrollTop = parent.scrollHeight
          })
          observer.observe(threadRef.current)
        }
        return () => {
          parent.removeEventListener('scroll', onScroll)
          parent.removeEventListener('wheel', onIntent)
          parent.removeEventListener('touchmove', onIntent)
          parent.removeEventListener('pointerdown', onIntent)
          parent.removeEventListener('keydown', onIntent)
          if (intentTimer) clearTimeout(intentTimer)
          if (observer) observer.disconnect()
        }
      }, [])

      React.useLayoutEffect(() => {
        const parent = scrollParentRef.current
        if (!parent) return
        const users = items.reduce((count, item) => count + (item.kind === 'user' ? 1 : 0), 0)
        if (users > userCountRef.current) nearBottomRef.current = true
        userCountRef.current = users
        if (nearBottomRef.current) parent.scrollTop = parent.scrollHeight
      }, [snapshot, items])

      React.useLayoutEffect(() => {
        const saved = prependRef.current
        if (!saved) return
        prependRef.current = null
        const parent = scrollParentRef.current
        if (parent) parent.scrollTop = saved.top + (parent.scrollHeight - saved.height)
      }, [visibleCount])

      const jumpToBottom = () => {
        const parent = scrollParentRef.current
        nearBottomRef.current = true
        setShowJump(false)
        if (!parent) return
        try { parent.scrollTo({ top: parent.scrollHeight, behavior: 'smooth' }) } catch (error) { parent.scrollTop = parent.scrollHeight }
      }

      const showEarlier = () => {
        const parent = scrollParentRef.current
        prependRef.current = parent ? { top: parent.scrollTop, height: parent.scrollHeight } : null
        setVisibleCount((count) => count + ROW_CHUNK)
      }

      const children = []
      if (hiddenCount) {
        children.push(e('div', { key: 'earlier', className: 'cgpt-more' },
          e('button', { type: 'button', className: 'cgpt-more-btn', onClick: showEarlier }, '加载更早的 ' + hiddenCount + ' 条消息')
        ))
      }
      for (const item of rows) {
        if (item.kind === 'user') children.push(e(MemoUserMessage, { key: item.key, item, variant, settings }))
        else if (item.kind === 'assistant') children.push(e(MemoAssistantMessage, { key: item.key, item, variant, settings, inputActions: props.inputActions }))
        else children.push(e(MemoSystemNote, { key: item.key, item }))
      }

      return e('div', { className: cx('cgpt-root', 'cgpt-v-' + variant), ref: rootRef },
        e('div', { className: 'cgpt-proto', role: 'banner' },
          e('div', { className: 'cgpt-proto-brand' },
            e('span', { className: 'cgpt-proto-dot' }),
            e('span', { className: 'cgpt-proto-name' }, 'dsh-cgpt-stream'),
            e('span', { className: 'cgpt-proto-badge' }, '原型')
          ),
          e('div', { className: 'cgpt-proto-switch', role: 'group', 'aria-label': '切换对话样式' },
            VARIANTS.map((entry) => e('button', {
              key: entry.id,
              type: 'button',
              className: cx('cgpt-proto-btn', variant === entry.id && 'is-active'),
              'aria-pressed': variant === entry.id,
              onClick: () => setVariant(entry.id),
              title: entry.hint,
            }, e('b', null, entry.id), e('span', null, entry.name)))
          ),
          e('button', {
            type: 'button',
            className: cx('cgpt-proto-gear', showSettings && 'is-active'),
            'aria-label': '视图设置',
            'aria-expanded': showSettings,
            'aria-controls': 'cgpt-settings-panel',
            title: '视图设置',
            onClick: () => setShowSettings(!showSettings),
          }, '⚙'),
          e('span', { className: 'cgpt-proto-meta' }, (HOST_VERSION ? 'DSH ' + HOST_VERSION + ' · ' : '') + '原生输入区'),
          showSettings ? e(SettingsPanel, {
            state: { ...settingsState, settings },
            variant,
            onVariant: setVariant,
            onToggle: (key, value) => { if (typeof props.onToggleSetting === 'function') props.onToggleSetting(key, value) },
            onClose: () => setShowSettings(false),
          }) : null
        ),
        e('div', { className: 'cgpt-stage' },
          e('main', { className: 'cgpt-thread', ref: threadRef, 'aria-label': '对话记录' },
            items.length === 0 ? e(EmptyState, { variant }) : children
          )
        ),
        showJump ? e('div', { className: 'cgpt-jump' },
          e('button', { type: 'button', className: 'cgpt-jump-btn', onClick: jumpToBottom }, '回到底部 ↓')
        ) : null
      )
    }

    let hostRemote = null

    function RootView(props) {
      const { sessionId, useInput, inputActions } = props
      const draft = React.useMemo(() => ({ sessionId, useInput, inputActions }), [sessionId, useInput, inputActions])
      const storeRef = React.useRef(null)
      if (!storeRef.current) storeRef.current = createSettingsStore(hostRemote)
      const store = storeRef.current
      const [, bump] = React.useState(0)
      React.useEffect(() => {
        let alive = true
        const unsubscribe = store.subscribe(() => { if (alive) bump((value) => value + 1) })
        store.load()
        return () => { alive = false; unsubscribe() }
      }, [])
      const settingsState = store.getState()
      return e(ErrorBoundary, { key: sessionId },
        e(DraftContext.Provider, { value: draft },
          e(StreamView, {
            ...props,
            settings: settingsState.settings,
            settingsState,
            onToggleSetting: (key, value) => { store.toggle(key, value) },
          })))
    }

    function apply(ctx) {
      hostRemote = ctx && ctx.remote ? ctx.remote : null
      installStyles()
      if (ctx && typeof ctx.effect === 'function') {
        ctx.effect(() => () => {
          if (typeof document === 'undefined') return
          const tag = document.querySelector('style[data-dsh-cgpt-stream="' + STYLE_KEY + '"]')
          if (tag) tag.remove()
          removeOpenUIStyles()
        })
      }
      ctx.slots.inject('conversation.view', () => ctx.slots.register({
        name: 'conversation.view',
        id: 'cgpt-stream',
        order: -10,
        label: () => '流式对话',
      }, RootView))
      ctx.slots.inject('conversation.chat.turnTail', () => ctx.slots.register({
        name: 'conversation.chat.turnTail',
        id: 'cgpt-openui',
        order: 30,
      }, OpenUITurnTail))
      ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
        name: 'tool.call.toolview',
        key: 'openui_generate',
      }, OpenUIToolStatus))
      ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
        name: 'conversation.chat.markdown.fence',
        key: 'openui',
        id: 'dsh-cgpt-stream/fence/openui',
      }, OpenUIFenceLayer))
      ctx.slots.inject('conversation.chat.markdown.fence', () => ctx.slots.register({
        name: 'conversation.chat.markdown.fence',
        key: 'openui-lang',
        id: 'dsh-cgpt-stream/fence/openui-lang',
      }, OpenUIFenceLayer))
    }

    exports.apply = apply
    exports.inject = ['slots', 'remote', 'remote.settings']
    // Test-only surface, gated so release bundles never expose internals; the
    // smoke/render tests opt in via window.__CGPT_TEST__.
    if (typeof window !== 'undefined' && window.__CGPT_TEST__) {
      exports.__test = {
        buildItems, withPending, assistantText, toolStatus, toolDisplayName, toolArgsRaw,
        toolResultText, splitUiFences, MarkdownBody, draftRevision, markItem, sameMessage,
        UserMessage, AssistantMessage, SystemNote, RootView, SettingsPanel,
        createSettingsStore, readSettings, writeSettings, normalizeSettings,
        DEFAULT_SETTINGS, SETTING_DEFS, StreamView, openuiSource, openuiResultsForTurn,
        OpenUIAnswer, OpenUIFenceLayer, insertOpenUIFollowUp, handleOpenUIAction,
      }
    }
    module.exports = exports
    return module.exports
  },
})